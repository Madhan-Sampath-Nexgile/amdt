from fastapi import APIRouter

try:
    from .. import legacy_core as lc
except ImportError:
    import legacy_core as lc

router = APIRouter(tags=['system'])

@router.get('/api/health')
def health_check() -> dict[str, str]:
    return lc.health_check()
