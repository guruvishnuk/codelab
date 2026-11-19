import time
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Exercise, Submission, User
from ..schemas import (
    CustomRunRequest,
    CustomRunResponse,
    ExerciseDetail,
    RunRequest,
    RunResponse,
    SubmissionItem,
    TestResult,
)
from ..runner import run_python
from ..auth import get_optional_current_user

router = APIRouter(prefix="/api/exercises", tags=["exercises"])


@router.post(
    "/run-custom",
    response_model=CustomRunResponse,
    summary="Execute Python code with custom stdin",
    description="Execute arbitrary Python code with custom stdin in an isolated sandbox and return stdout/stderr with execution timing.",
)
def run_custom_code(body: CustomRunRequest):
    """Execute code with custom stdin and measure execution duration in milliseconds."""
    start_time = time.perf_counter()
    out, err = run_python(body.code, body.stdin)
    duration_ms = int((time.perf_counter() - start_time) * 1000)
    return CustomRunResponse(
        stdout=out,
        stderr=err,
        execution_time_ms=duration_ms,
    )


@router.get(
    "/{exercise_id}",
    response_model=ExerciseDetail,
    summary="Get exercise details",
    description="Retrieve prompt, starter code, and next exercise reference for a specific exercise.",
)
def get_exercise(exercise_id: int, db: Session = Depends(get_db)):
    """Fetch complete exercise details and instructions by ID."""
    ex = db.get(Exercise, exercise_id)
    if not ex:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exercise not found")
    return ExerciseDetail(
        id=ex.id,
        title=ex.title,
        difficulty=ex.difficulty,
        prompt_md=ex.prompt_md,
        starter_code=ex.starter_code,
        topic_slug=ex.topic.slug,
        next_exercise_id=_next_exercise_id(db, ex),
        prev_exercise_id=_prev_exercise_id(db, ex),
    )


def _next_exercise_id(db: Session, current: Exercise) -> int | None:
    """Return the id of the next exercise in the same topic, or None if last."""
    next_ex = (
        db.query(Exercise)
        .filter(Exercise.topic_id == current.topic_id, Exercise.position > current.position)
        .order_by(Exercise.position)
        .first()
    )
    return next_ex.id if next_ex else None


def _prev_exercise_id(db: Session, current: Exercise) -> int | None:
    """Return the id of the previous exercise in the same topic, or None if first."""
    prev_ex = (
        db.query(Exercise)
        .filter(Exercise.topic_id == current.topic_id, Exercise.position < current.position)
        .order_by(Exercise.position.desc())
        .first()
    )
    return prev_ex.id if prev_ex else None


@router.post(
    "/{exercise_id}/run",
    response_model=RunResponse,
    summary="Execute Python code against test cases",
    description="Run user submitted Python code against test cases in an isolated subprocess sandbox.",
)
def run_exercise(
    exercise_id: int,
    body: RunRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
):
    """Execute code against test cases, evaluate pass/fail, and award XP if logged in."""
    ex = db.get(Exercise, exercise_id)
    if not ex:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exercise not found")

    results = []
    for case in ex.test_cases:
        out, err = run_python(body.code, case["input"])
        results.append(
            TestResult(
                passed=(not err and out == case["expected"].strip()),
                input=case["input"],
                expected=case["expected"],
                actual=out,
                error=err,
            )
        )

    all_passed = all(r.passed for r in results)

    is_first_solve = False
    xp_earned = 0
    if all_passed and current_user:
        prev_passed = (
            db.query(Submission)
            .filter(
                Submission.exercise_id == ex.id,
                Submission.user_id == current_user.id,
                Submission.passed == True,
            )
            .first()
        )
        if not prev_passed:
            is_first_solve = True
            diff_xp = {"easy": 50, "medium": 100, "hard": 200}
            xp_earned = diff_xp.get(ex.difficulty.lower(), 50)

    # If user is logged in, save their progress in the database
    if current_user:
        db.add(
            Submission(
                exercise_id=ex.id,
                user_id=current_user.id,
                code=body.code,
                passed=all_passed,
            )
        )
        db.commit()

    return RunResponse(
        passed=all_passed,
        results=results,
        xp_earned=xp_earned,
        is_first_solve=is_first_solve,
    )


@router.get(
    "/{exercise_id}/submissions",
    response_model=list[SubmissionItem],
    summary="Get user submission history for an exercise",
    description="Retrieve past code submissions and evaluation status for the authenticated user on this exercise.",
)
def get_exercise_submissions(
    exercise_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
):
    """Retrieve up to 20 past submissions for the current user and exercise, newest first."""
    if not current_user:
        return []
    ex = db.get(Exercise, exercise_id)
    if not ex:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exercise not found")
    return (
        db.query(Submission)
        .filter(
            Submission.exercise_id == exercise_id,
            Submission.user_id == current_user.id,
        )
        .order_by(Submission.created_at.desc())
        .limit(20)
        .all()
    )
