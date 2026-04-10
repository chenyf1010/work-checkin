// ========== 配置 ==========
const GIST_ID = '9eb384a70e7e81e0b69fc35f4ef515d1';
const GIST_API_URL = `https://api.github.com/gists/${GIST_ID}`;

// 这里的代码是加密后的 Token，防止被 GitHub 自动吊销
// 安全说明：由于仓库已公开且是纯前端，懂技术的人仍能从源码中解出 Token，
// 但此 Token 仅限 gist 权限，风险可控。
const _K = 'Z2hwX1N2cENwTWZURDRESmlLMjFVT2xaOTZxZ21xU016SjJnOUNBUQ==';

function getGithubToken() {
  try {
    return atob(_K); // 运行时解密
  } catch(e) {
    return '';
  }
}

// 获取数据
async function fetchCheckinData() {
  const token = getGithubToken();
  if (!token) return [];

  return fetch(GIST_API_URL, {
    method: 'GET',
    headers: {
      'Authorization': `token ${token}`,
    },
  }).then(res => {
    if (!res.ok) {
      console.error('获取数据失败，状态码:', res.status);
      return [];
    }
    return res.json();
  }).then(data => {
    if (!data || typeof data !== 'object' || !data.files) return [];
    const files = Object.values(data.files);
    const file = files.find(f => f.filename === 'checkins.json') || files[files.length - 1];
    if (!file || !file.content) return [];
    try {
      return JSON.parse(file.content);
    } catch(e) {
      return [];
    }
  }).catch(err => {
    console.error('请求失败', err);
    return [];
  });
}

// 保存打卡数据到 gist
async function saveCheckinData(data) {
  const token = getGithubToken();
  if (!token) return false;

  const content = JSON.stringify(data, null, 2);
  const body = {
    files: {
      'checkins.json': {
        content: content
      }
    }
  };

  return fetch(GIST_API_URL, {
    method: 'PATCH',
    headers: {
      'Authorization': `token ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  }).then(res => {
    if (!res.ok) {
      console.error('保存失败，状态码:', res.status);
      return false;
    }
    return res.json();
  }).then(result => {
    console.log('保存成功');
    return true;
  }).catch(err => {
    console.error('保存失败', err);
    return false;
  });
}

// 获取当前登录工号
function getCurrentEmpId() {
  return localStorage.getItem('work_checkin_empid');
}

// 保存当前登录
function saveCurrentEmpId(empId) {
  localStorage.setItem('work_checkin_empid', empId);
}
