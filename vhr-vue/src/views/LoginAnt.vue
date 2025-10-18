<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>人力资源管理系统</h2>
        <p>请登录您的账户</p>
      </div>

      <a-form
        :model="loginForm"
        :rules="rules"
        ref="loginFormRef"
        @finish="handleLogin"
        class="login-form"
      >
        <a-form-item name="username">
          <a-input
            v-model:value="loginForm.username"
            placeholder="请输入用户名"
            size="large"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="loginForm.password"
            placeholder="请输入密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item name="code">
          <div class="captcha-container">
            <a-input
              v-model:value="loginForm.code"
              placeholder="请输入验证码"
              size="large"
              class="captcha-input"
            />
            <img
              :src="captchaUrl"
              @click="updateCaptcha"
              class="captcha-img"
              alt="验证码"
            />
          </div>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
          >
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const loading = ref(false)
const loginFormRef = ref()

const loginForm = reactive({
  username: '',
  password: '',
  code: ''
})

const captchaUrl = ref('/captcha?time=' + new Date().getTime())

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

const updateCaptcha = () => {
  captchaUrl.value = '/captcha?time=' + new Date().getTime()
}

const handleLogin = async () => {
  loading.value = true
  try {
    const response = await axios.post('/login', {
      username: loginForm.username,
      password: loginForm.password,
      code: loginForm.code
    })

    if (response.data.success) {
      message.success('登录成功')
      // 保存用户信息到sessionStorage
      window.sessionStorage.setItem('hr', JSON.stringify(response.data.data))
      // 跳转到首页
      router.push('/home')
    } else {
      message.error(response.data.message || '登录失败')
      updateCaptcha()
    }
  } catch (error) {
    message.error('登录请求失败')
    updateCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  updateCaptcha()
})
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-size: 400% 400%;
  animation: gradientBG 15s ease infinite;
}

@keyframes gradientBG {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.login-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #333;
  margin-bottom: 10px;
  font-size: 24px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  width: 100%;
}

.captcha-container {
  display: flex;
  gap: 10px;
}

.captcha-input {
  flex: 1;
}

.captcha-img {
  width: 120px;
  height: 40px;
  cursor: pointer;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
}

.captcha-img:hover {
  border-color: #40a9ff;
}
</style>