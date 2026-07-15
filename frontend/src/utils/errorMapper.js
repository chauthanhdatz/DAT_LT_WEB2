export const mapErrorCodeToMessage = (error) => {
  if (!error.response) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng lưới của bạn.';
  }

  const { status, data } = error.response;
  const errorCode = data?.errorCode;
  const backendMessage = data?.message;

  // Lỗi xác thực
  if (status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  }
  if (status === 403) {
    return 'Bạn không có quyền thực hiện hành động này.';
  }

  // Tùy chọn: Map các errorCode cụ thể từ Backend
  const errorMap = {
    'ERR_USER_NOT_FOUND': 'Không tìm thấy người dùng.',
    'ERR_INVALID_PASSWORD': 'Mật khẩu không chính xác.',
    'ERR_SHELTER_NOT_ACTIVE': 'Trạm cứu hộ chưa được kích hoạt.',
    'ERR_ANIMAL_NOT_FOUND': 'Không tìm thấy thông tin thú cưng.',
    'ERR_DUPLICATE_EMAIL': 'Email này đã được sử dụng.',
    'ERR_DUPLICATE_USERNAME': 'Tên đăng nhập đã tồn tại.',
  };

  if (errorCode && errorMap[errorCode]) {
    return errorMap[errorCode];
  }

  // Fallback về tin nhắn backend nếu có, hoặc tin nhắn mặc định
  return backendMessage || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
};
