// 网络连接测试工具
export function testNetworkConnection() {
    console.log('=== 网络连接测试开始 ===');

    // 测试不同的请求方式
    const tests = [
        {
            name: '直接fetch到代理端点',
            url: '/login',
            method: 'POST',
            body: 'username=test&password=test'
        },
        {
            name: 'fetch到Vite代理',
            url: '/login',
            method: 'HEAD'
        },
        {
            name: '检查当前页面URL',
            url: window.location.href,
            method: 'INFO'
        }
    ];

    tests.forEach(async (test, index) => {
        try {
            console.log(`测试 ${index + 1}: ${test.name}`);

            if (test.method === 'INFO') {
                console.log('当前页面信息:', {
                    href: window.location.href,
                    origin: window.location.origin,
                    host: window.location.host,
                    port: window.location.port
                });
            } else if (test.method === 'HEAD') {
                const response = await fetch(test.url, {
                    method: 'HEAD',
                    mode: 'no-cors'
                });
                console.log(`✅ ${test.name} 成功`);
            } else {
                const response = await fetch(test.url, {
                    method: test.method,
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: test.body,
                    mode: 'no-cors'
                });
                console.log(`✅ ${test.name} 成功，状态: ${response.status || 'unknown'}`);
            }
        } catch (error) {
            console.error(`❌ ${test.name} 失败:`, error.message);
        }
    });

    console.log('=== 网络连接测试结束 ===');
}

// 测试axios配置
export function testAxiosConfig(axios) {
    console.log('=== Axios配置测试 ===');
    console.log('Axios默认配置:', {
        baseURL: axios.defaults.baseURL,
        timeout: axios.defaults.timeout,
        headers: axios.defaults.headers
    });
}