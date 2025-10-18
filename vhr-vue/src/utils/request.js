/*在这个文件中我们对请求和响应进行封装*/
import axios from "axios";
import {message} from "ant-design-vue";
import router from "@/router/index.js";

// 配置axios默认设置
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

// 创建axios实例
const service = axios.create({
    // 注意：不要设置baseURL，让请求通过Vite代理
    // baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
    timeout: import.meta.env.VITE_API_TIMEOUT || 10000,
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    withCredentials: true, // 允许携带cookie
    headers: {
        'Content-Type': 'application/json;charset=utf-8'
    }
})

// 请求拦截器
service.interceptors.request.use(
    config => {
        // 在发送请求之前做些什么
        // 例如添加认证token
        const token = window.sessionStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = 'Bearer ' + token;
        }

        // 特殊处理登录请求
        if (config.url === '/login' && config.method === 'post') {
            // 登录请求使用表单格式，不需要添加JSON Content-Type
            // 保持原有的application/x-www-form-urlencoded
        } else {
            // 其他请求使用JSON格式
            config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json;charset=utf-8';
        }

        // 添加时间戳防止缓存
        if (config.method === 'get') {
            config.params = {
                ...config.params,
                _t: Date.now()
            };
        }

        console.log('请求配置:', config);
        return config;
    },
    error => {
        // 对请求错误做些什么
        console.error('请求错误:', error);

        // 详细的错误信息处理
        if (error.code === 'ECONNABORTED') {
            console.error('请求超时错误，超时时间:', error.config?.timeout);
            message.error({
                content: '请求超时，请检查网络连接或稍后重试',
                duration: 3,
                icon: () => null
            });
        } else if (error.message) {
            console.error('错误消息:', error.message);
            if (error.message.includes('Network Error')) {
                message.error({
                    content: '网络连接错误，请检查服务器是否运行',
                    duration: 3,
                    icon: () => null
                });
            }
        }

        return Promise.reject(error);
    }
);
service.interceptors.response.use(
    success => {
        //获取服务端返回的状态码，如果服务端没有设置状态码，默认就是 200
        const code = success.data.status || 200;
        const msg = success.data.message || '操作成功';

        if (code == 200) {
            //说明请求成功
            if (success.data.message) {
                message.success({
                    content: success.data.message,
                    duration: 2,
                    icon: () => null
                });
            }
            //返回服务端返回的 JSON
            return success.data;
        } else {
            message.error({
                content: msg,
                duration: 3,
                icon: () => null
            });
            return Promise.reject(new Error(msg));
        }
    },
    error => {
        console.error('响应错误:', error);

        let messageText = '请求失败';
        let duration = 3;

        if (error.response) {
            // 请求已发出，但服务器响应的状态码不在 2xx 范围内
            const status = error.response.status;
            const data = error.response.data;

            switch (status) {
                case 400:
                    messageText = data.message || '请求参数错误';
                    break;
                case 401:
                    messageText = '未登录或登录已过期';
                    // 清除本地存储的用户信息
                    window.sessionStorage.removeItem('hr');
                    window.sessionStorage.removeItem('token');
                    // 跳转到登录页
                    router.replace('/');
                    break;
                case 403:
                    messageText = '没有权限访问该资源';
                    break;
                case 404:
                    messageText = '请求的资源不存在';
                    break;
                case 500:
                    messageText = '服务器内部错误';
                    break;
                case 503:
                    messageText = '服务暂时不可用';
                    break;
                default:
                    messageText = data.message || `请求失败：${status}`;
            }

            // 如果是401错误，显示时间稍长一些
            if (status === 401) {
                duration = 4;
            }
        } else if (error.request) {
            // 请求已发出，但没有收到响应
            messageText = '无法连接到服务器，请检查网络连接';
            duration = 4;
        } else {
            // 发送请求时出了点问题
            messageText = error.message || '请求发送失败';
        }

        message.error({
            content: messageText,
            duration: duration,
            icon: () => null
        });

        return Promise.reject(error);
    }
);

export default service;
