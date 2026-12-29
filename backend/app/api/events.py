"""Server-sent event bus for live workspace updates.

Single-process fan-out: every connected client gets one queue. Enough for the
local-first deployment; swap for Redis pub/sub when the API runs on more than
one worker.
"""
import asyncio
import json
from typing import Any, AsyncIterator, Set

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

router = APIRouter(prefix="/events", tags=["Realtime"])

_subscribers: Set[asyncio.Queue] = set()


def publish(event: dict[str, Any]) -> None:
    """Push an event to every subscriber. Safe to call from worker threads."""
    if not _subscribers:
        return
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return
    for queue in list(_subscribers):
        loop.call_soon_threadsafe(_offer, queue, event)


def _offer(queue: asyncio.Queue, event: dict[str, Any]) -> None:
    try:
        queue.put_nowait(event)
    except asyncio.QueueFull:
        pass


@router.get("/stream")
async def event_stream() -> StreamingResponse:
    queue: asyncio.Queue = asyncio.Queue(maxsize=64)
    _subscribers.add(queue)

    async def generator() -> AsyncIterator[str]:
        try:
            yield "event: ready\ndata: {}\n\n"
            while True:
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=15)
                    yield f"event: mutation\ndata: {json.dumps(event)}\n\n"
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            _subscribers.discard(queue)

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
