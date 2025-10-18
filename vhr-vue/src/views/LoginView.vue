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

const {proxy} = getCurrentInstance();


const data = reactive({
  hr: {
    username: 'admin',
    password: '123'
  },
  loading: false
})
const {hr, loading} = toRefs(data);

function loginHandle() {
  loading.value = true;
  login(hr.value).then(data => {
    loading.value = false;
    //1. 先把用户信息保存起来，后面用
    //这里保存的数据格式是 key-value 形式的，value 只能是字符串，不能是 JSON 对象
    window.sessionStorage.setItem("hr", JSON.stringify(data.data));

    // 显示成功消息（可以选择是否显示图标）
    message.success({
      content: '登录成功',
      duration: 1.5,
      icon: () => null, // 不显示图标
      onClose: () => {
        //获取到请求地址栏的 redirect 参数 http://localhost:5173/?redirect=/per/emp
        let redirect = proxy.$router.currentRoute.value.query.redirect;
        //2. 跳转
        proxy.$router.replace(redirect ? redirect : '/home');
      }
    });
  }).catch(err => {
    loading.value = false;
    // 显示错误消息（不显示图标）
    message.error({
      content: '登录失败：用户名或密码错误',
      duration: 2,
      icon: () => null // 不显示图标
    });
  })
}

function resetForm() {
  hr.value.username = '';
  hr.value.password = '';
}
</script>

<style scoped>

</style>
