<template>
  <div style="display: flex;justify-content: center">
    <a-spin :spinning="loading" tip="拼命登录中...">
      <a-card class="box-card" style="width: 400px;margin-top: 150px">
        <template #title>
          <div class="card-header">
            <span>登录</span>
          </div>
        </template>
        <a-form :model="hr" layout="vertical">
          <a-form-item label="用户名">
            <a-input v-model:value="hr.username" placeholder="请输入用户名..." allow-clear/>
          </a-form-item>
          <a-form-item label="用户密码">
            <a-input-password
                v-model:value="hr.password"
                placeholder="请输入用户密码..."
            />
          </a-form-item>
        </a-form>
        <template #actions>
          <div style="display: flex;justify-content: center;gap: 10px">
            <a-button @click="resetForm">重置</a-button>
            <a-button type="primary" @click="loginHandle">登录</a-button>
          </div>
        </template>
      </a-card>
    </a-spin>
  </div>
</template>

<script setup>
import {reactive, toRefs} from "vue";
import {login} from "@/api/login.js";
import {getCurrentInstance} from "vue";
import {message} from "ant-design-vue";
import {testNetworkConnection, testAxiosConfig} from "@/utils/network-test.js";

const {proxy} = getCurrentInstance();


const data = reactive({
  hr: {
    username: 'admin',
    password: '123'
  },
  loading: false
})
const {hr, loading} = toRefs(data);

async function checkServerConnection() {
  try {
    // 尝试多个端点来检查服务器状态
    const endpoints = ['/login', '/api/login', '/'];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache',
          timeout: 3000
        });
        console.log(`服务器连接检查成功: ${endpoint}`);
        return true;
      } catch (endpointError) {
        console.log(`端点 ${endpoint} 检查失败:`, endpointError.message);
        continue;
      }
    }

    console.error('所有服务器连接检查失败');
    return false;
  } catch (error) {
    console.error('服务器连接检查失败:', error);
    return false;
  }
}

async function loginHandle() {
  // 验证输入
  if (!hr.value.username || !hr.value.password) {
    message.warning({
      content: '请输入用户名和密码',
      duration: 2,
      icon: () => null
    });
    return;
  }

  // 检查服务器连接
  const serverAvailable = await checkServerConnection();
  if (!serverAvailable) {
    message.warning({
      content: '无法连接到服务器，请检查服务器是否运行',
      duration: 3,
      icon: () => null
    });
    return;
  }

  loading.value = true;
  console.log('开始登录请求:', hr.value);
  console.log('当前环境:', {
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: import.meta.env.VITE_API_TIMEOUT,
    windowLocation: window.location.href,
    windowOrigin: window.location.origin
  });

  // 运行网络测试
  console.log('=== 运行网络连接测试 ===');
  testNetworkConnection();
  testAxiosConfig(login); // 传入login函数来测试axios配置

  login(hr.value).then(response => {
    console.log('登录响应:', response);
    loading.value = false;

    // 检查响应数据结构
    if (response.data) {
      //1. 保存用户信息到sessionStorage
      window.sessionStorage.setItem("hr", JSON.stringify(response.data));

      //2. 如果响应中包含token，也保存起来
      if (response.token) {
        window.sessionStorage.setItem("token", response.token);
      }

      //3. 显示成功消息并跳转
      message.success({
        content: '登录成功！欢迎回来',
        duration: 1.5,
        icon: () => null,
        onClose: () => {
          // 获取重定向参数
          let redirect = proxy.$router.currentRoute.value.query.redirect;
          console.log('跳转到:', redirect || '/home');
          proxy.$router.replace(redirect ? redirect : '/home');
        }
      });
    } else {
      throw new Error('服务器返回数据格式错误');
    }
  }).catch(error => {
    loading.value = false;
    console.error('登录失败:', error);
    console.error('错误详情:', {
      message: error.message,
      code: error.code,
      response: error.response,
      request: error.request,
      config: error.config
    });

    // 根据错误类型显示不同的消息
    let errorMsg = '登录失败';

    if (error.code === 'ECONNABORTED') {
      errorMsg = '请求超时，请检查网络连接';
    } else if (error.message && error.message.includes('Network Error')) {
      errorMsg = '网络连接错误，请检查服务器是否运行';
    } else if (error.response) {
      // 服务器返回了错误状态码
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          errorMsg = data.message || '请求参数错误';
          break;
        case 401:
          errorMsg = data.message || '用户名或密码错误';
          break;
        case 403:
          errorMsg = '没有权限访问';
          break;
        case 404:
          errorMsg = '登录接口不存在';
          break;
        case 500:
          errorMsg = data.message || '服务器内部错误';
          break;
        default:
          errorMsg = data.message || `登录失败：${status}`;
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      errorMsg = '无法连接到服务器，请检查网络连接';
    } else {
      // 发送请求时出错
      errorMsg = error.message || '登录请求发送失败';
    }

    message.error({
      content: errorMsg,
      duration: 2.5,
      icon: () => null
    });
  });
}

function resetForm() {
  hr.value.username = '';
  hr.value.password = '';
}
</script>

<style scoped>

</style>
