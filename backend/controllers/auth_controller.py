from fastapi import APIRouter, Header

try:
    from .. import legacy_core as lc
except ImportError:
    import legacy_core as lc

router = APIRouter(prefix='/api/auth', tags=['auth'])

@router.post('/login', response_model=lc.LoginResponse)
def login(payload: lc.LoginRequest) -> lc.LoginResponse:
    return lc.login(payload)

@router.post('/social-login', response_model=lc.LoginResponse)
def social_login(payload: lc.SocialLoginRequest) -> lc.LoginResponse:
    return lc.social_login(payload)

@router.post('/verify-2fa', response_model=lc.Verify2FAResponse)
def verify_2fa(payload: lc.Verify2FARequest) -> lc.Verify2FAResponse:
    return lc.verify_2fa(payload)

@router.post('/register', response_model=lc.RegisterResponse, status_code=201)
def register(payload: lc.RegisterRequest) -> lc.RegisterResponse:
    return lc.register(payload)

@router.post('/forgot-password/request-code', response_model=lc.ForgotPasswordRequestCodeResponse)
def forgot_password_request_code(payload: lc.ForgotPasswordRequestCodeRequest) -> lc.ForgotPasswordRequestCodeResponse:
    return lc.forgot_password_request_code(payload)

@router.post('/forgot-password/verify-code', response_model=lc.ForgotPasswordVerifyCodeResponse)
def forgot_password_verify_code(payload: lc.ForgotPasswordVerifyCodeRequest) -> lc.ForgotPasswordVerifyCodeResponse:
    return lc.forgot_password_verify_code(payload)

@router.post('/forgot-password/reset', response_model=lc.ForgotPasswordResetResponse)
def forgot_password_reset(payload: lc.ForgotPasswordResetRequest) -> lc.ForgotPasswordResetResponse:
    return lc.forgot_password_reset(payload)

@router.post('/resend-2fa', response_model=lc.Resend2FAResponse)
def resend_two_factor(payload: lc.Resend2FARequest) -> lc.Resend2FAResponse:
    return lc.resend_two_factor(payload)

@router.post('/logout', response_model=lc.LogoutResponse)
def logout(authorization: str | None = Header(default=None)) -> lc.LogoutResponse:
    return lc.logout(authorization)

@router.get('/me')
def me(authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.me(authorization)
