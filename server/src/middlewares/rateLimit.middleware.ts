import rateLimit from 'express-rate-limit';

// Chặn spam đăng nhập/đăng ký: Tối đa 10 lần / 15 phút
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau 15 phút!',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Chỉ tính các lần đăng nhập thất bại.
// Request thành công (HTTP status < 400) được bỏ khỏi bộ đếm.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Bạn đã thử đăng nhập thất bại quá nhiều lần. Vui lòng thử lại sau 15 phút!',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: {
    success: false,
    message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
