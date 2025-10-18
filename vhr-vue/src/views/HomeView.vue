<template>
  <div style="background-color: #f0f2f5; min-height: 100vh">
    <a-layout style="min-height: 100vh; background: transparent">
      <a-layout-header style="background-color: #02adff;display: flex;justify-content: space-between;align-items: center;padding: 0 24px; position: relative; z-index: 100">
        <div style="font-family: 华文行楷;font-size: 30px;color: white">微人事</div>
        <div>
          <a-dropdown placement="bottomRight">
            <span style="cursor: pointer;display: flex;align-items: center;color: white">
              {{ hr.name }}
              <img :src="hr.userface" style="width: 48px;height: 48px;border-radius: 24px;margin-left: 8px" alt="">
            </span>
            <template #overlay>
              <a-menu @click="menuHandle">
                <a-menu-item key="usercenter">个人中心</a-menu-item>
                <a-menu-item key="settings">设置</a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout">注销登录</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>
      <a-layout>
        <a-layout-sider width="200px" style="background: #fff">
          <a-menu mode="inline" :selected-keys="selectedKeys" :open-keys="openKeys" @select="menuSelect">
            <template v-for="(menu,indexi) in menus">
              <a-sub-menu :key="indexi+''" v-if="!menu.hidden">
                <template #title>
                  <span>{{ menu.name }}</span>
                </template>
                <a-menu-item v-for="(child,indexj) in menu.children" :key="child.path">{{
                    child.name
                  }}
                </a-menu-item>
              </a-sub-menu>
            </template>
          </a-menu>
        </a-layout-sider>
        <a-layout-content style="margin: 24px; background: transparent">
          <a-breadcrumb style="margin-bottom: 16px" v-if="proxy.$router.currentRoute.value.path!='/home'">
            <a-breadcrumb-item><a href="#/home">主页</a></a-breadcrumb-item>
            <a-breadcrumb-item>{{ proxy.$router.currentRoute.value.name }}</a-breadcrumb-item>
          </a-breadcrumb>
          <div v-if="proxy.$router.currentRoute.value.path=='/home'" style="font-size: 35px;font-family: 华文行楷;color: red;text-align: center">欢迎来到微人事脚手架！</div>
          <RouterView/>
        </a-layout-content>
      </a-layout>
    </a-layout>
  </div>
</template>
<script setup>
import {RouterView} from 'vue-router'
import {reactive, toRefs} from "vue";
import {logout} from "@/api/login.js";
import {getCurrentInstance} from "vue";
import {loadMenus} from "@/api/menus.js";
import HomeView from "@/views/HomeView.vue";
import {menusStore} from "@/stores/index.js";
import {message, Modal} from 'ant-design-vue';

const mStore = menusStore();
const {proxy} = getCurrentInstance();
//加载指定路径下的所有 .vue 组件，modules 变量类似于 map，其中 key 就是组件的路径（/src/views/emp/EmpBasic.vue），value 则是组件对象
const modules = import.meta.glob('@/views/**/*.vue');


const data = reactive({
  hr: JSON.parse(window.sessionStorage.getItem("hr")),
  menus: mStore.menus,
  selectedKeys: [],
  openKeys: []
})
const {hr, menus, selectedKeys, openKeys} = toRefs(data);

function menuSelect({ item, key, keyPath }) {
  proxy.$router.push(key);
}

function loadAllMenus() {
  loadMenus().then(res => {
    menus.value = res.data;
    let fmtMenus = formatMenus(res.data);
    console.log(fmtMenus);
    fmtMenus.forEach(m => {
      proxy.$router.addRoute(m)
    })
  })
}

function formatMenus(menus) {
  let result = [];
  menus.forEach(menu => {
    let {path, name, children, component} = menu;
    if (children && children instanceof Array) {
      //递归去格式化 children
      children = formatMenus(children);
    }
    let formatM = {
      path: path,
      name: name,
      children: children,
      component: loadView(component)
    }
    result.push(formatM);
  })
  return result;
}

function loadView(viewPath) {
  if (viewPath == '/src/views/HomeView.vue') {
    return HomeView;
  } else {
    return modules[viewPath];
  }
}

function menuHandle(event) {
  console.log('菜单事件触发:', event);
  const cmd = event.key;
  console.log('命令:', cmd);

  if (cmd === 'logout') {
    console.log('执行注销操作');
    Modal.confirm({
      title: '提示',
      content: '此操作将注销登录，是否继续?',
      okText: '确认',
      cancelText: '取消',
      onOk() {
        console.log('用户确认注销');
        return logout().then(res => {
          console.log('注销成功', res);
          //1. 注销成功，两件事
          window.sessionStorage.removeItem('hr');
          //跳转到登录页面
          proxy.$router.replace('/');
          //清空菜单数组
          mStore.clearMenus();
        }).catch(err => {
          console.error('注销失败', err);
          message.error('注销失败，请重试');
        });
      },
      onCancel() {
        console.log('用户取消注销');
        message.info('已取消操作');
      },
    });
  }
}

console.log('==============')
// loadAllMenus();
</script>

<style scoped>
/* 修复Ant Design Vue布局样式问题 */
:deep(.ant-layout) {
  background: transparent;
}

:deep(.ant-layout-header) {
  line-height: 64px;
  height: 64px;
  padding: 0;
}

:deep(.ant-menu) {
  border: none;
}

:deep(.ant-layout-sider) {
  border-right: 1px solid #f0f0f0;
}
</style>
