import request from "@/utils/request.js";

export function login(hr) {
    // 创建URLSearchParams对象来构建表单数据
    const formData = new URLSearchParams();
    formData.append('username', hr.username);
    formData.append('password', hr.password);

    // 尝试通过代理，如果失败则使用绝对路径
    return request({
        url: '/login', // 通过Vite代理
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    }).catch(error => {
        console.log('代理请求失败，尝试直接连接:', error.message);
        // 如果代理失败，尝试直接连接到后端
        return request({
            url: 'http://localhost:8080/login', // 直接连接
            method: 'post',
            data: formData,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
    });
}

export function logout() {
    return request({
        url: '/api/logout',
        method: 'get'
    })
}
