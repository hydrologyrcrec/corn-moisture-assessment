# import ssl
# from app.core.config import settings

# def build_ssl_context() -> ssl.SSLContext | None:
#     """
#     For AWS RDS, prefer certificate validation.
#     If RDS_CA_BUNDLE_PATH is not set, fallback can be None,
#     but production should use a CA bundle.
#     """
#     if not settings.RDS_CA_BUNDLE_PATH:
#         return None

#     context = ssl.create_default_context(cafile=settings.RDS_CA_BUNDLE_PATH)
#     context.check_hostname = True
#     context.verify_mode = ssl.CERT_REQUIRED
#     return context

import ssl
from app.core.config import settings

def build_ssl_context() -> ssl.SSLContext | None:
    if not settings.RDS_CA_BUNDLE_PATH:
        return None

    try:
        context = ssl.create_default_context(
            cafile=settings.RDS_CA_BUNDLE_PATH
        )
        context.check_hostname = True
        context.verify_mode = ssl.CERT_REQUIRED
        return context
    except Exception:
        return None  # fallback safely