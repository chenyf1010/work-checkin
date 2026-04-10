// ========== 配置 ==========
const GIST_ID = '9eb384a70e7e81e0b69fc35f4ef515d1';
const GIST_API_URL = `https://api.github.com/gists/${GIST_ID}`;

// 从本地存储获取 Token
function getGithubToken() {
  let token = localStorage.getItem('github_checkin_token');
  if (!token) {
    token = prompt('请输入您的 GitHub Personal Access Token (需勾选 gist 权限):');
    if (token) {
      localStorage.setItem('github_checkin_token', token);
    }
  }
  return token;
}

// 清除并重新设置 Token（用于配置错误时）
function resetGithubToken() {
  localStorage.removeItem('github_checkin_token');
  location.reload();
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
      if (res.status === 401) {
        alert('认证失败，Token 可能已失效。点击确定重新设置。');
        resetGithubToken();
      }
      return [];
    }
    return res.json();
  }).then(data => {
    // 增加严格校验，防止 data 为 null 或没有 files 属性
    if (!data || typeof data !== 'object' || !data.files) {
      console.error('返回数据格式不正确', data);
      return [];
    }
    const files = Object.values(data.files);
    if (files.length === 0) return [];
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
    if (res.status === 401) {
      alert('认证失败，Token 可能已失效。');
      resetGithubToken();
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
