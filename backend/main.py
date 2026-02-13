from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from . import legacy_core as lc
    from .controllers.auth_controller import router as auth_router
    from .controllers.scenario_controller import router as scenario_router
    from .controllers.system_controller import router as system_router
except ImportError:
    import legacy_core as lc
    from controllers.auth_controller import router as auth_router
    from controllers.scenario_controller import router as scenario_router
    from controllers.system_controller import router as system_router


def create_app() -> FastAPI:
    app = FastAPI(title='AMDT Backend API', version='1.0.0')

    app.add_middleware(
        CORSMiddleware,
        allow_origins=['http://localhost:4200', 'http://127.0.0.1:4200'],
        allow_credentials=True,
        allow_methods=['*'],
        allow_headers=['*'],
    )

    @app.on_event('startup')
    def on_startup() -> None:
        lc.init_db()

    app.include_router(system_router)
    app.include_router(auth_router)
    app.include_router(scenario_router)
    return app


app = create_app()
