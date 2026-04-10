// ========== 首页 ==========
document.addEventListener('DOMContentLoaded', function() {
  // 检查已经登录了吗
  const savedEmpId = getCurrentEmpId();
  const empIdInput = document.getElementById('empId');
  const checkinForm = document.getElementById('checkinForm');
  const loginBtn = document.getElementById('loginBtn');

  if (savedEmpId && empIdInput) {
    empIdInput.value = savedEmpId;
    if (checkinForm) checkinForm.style.display = 'block';
    loadMyHistory(savedEmpId);
  } else if (loginBtn) {
    loginBtn.addEventListener('click', function() {
      const empId = empIdInput ? empIdInput.value.trim() : '';
      if (!empId) {
        alert('请输入工号');
        return;
      }
      saveCurrentEmpId(empId);
      if (checkinForm) checkinForm.style.display = 'block';
      loadMyHistory(empId);
    });
  }

  // 图片上传预览
  const photoUpload = document.getElementById('photoUpload');
  if (photoUpload) {
    photoUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(event) {
            const preview = document.getElementById('photoPreview');
            if (preview) {
                preview.innerHTML = `<img src="${event.target.result}" alt="照片预览">`;
            }
        };
        reader.readAsDataURL(file);
    });
  }

  // 提交打卡
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', async function() {
        const empId = getCurrentEmpId();
        const customerUnitEl = document.getElementById('customerUnit');
        const contentEl = document.getElementById('visitContent');
        const photoPreview = document.getElementById('photoPreview');

        const customerUnit = customerUnitEl ? customerUnitEl.value.trim() : '';
        const content = contentEl ? contentEl.value.trim() : '';
        const photo = photoPreview ? photoPreview.innerHTML : '';

        if (!empId) {
            alert('请先输入工号登录');
            return;
        }
        if (!customerUnit) {
            alert('请输入客户单位');
            return;
        }
        if (!content) {
            alert('请输入拜访内容');
            return;
        }

        // 构建打卡数据
        const newCheckin = {
            id: Date.now(),
            create_time: new Date().toLocaleString('zh-CN'),
            emp_id: empId,
            customer_unit: customerUnit,
            visit_content: content,
            photo: photo
        };

        // 获取现有数据添加
        const allData = await fetchCheckinData();
        allData.push(newCheckin);

        // 保存回去
        const success = await saveCheckinData(allData);
        if (success) {
            alert('✅ 打卡成功！');
            // 清空表单
            if (customerUnitEl) customerUnitEl.value = '';
            if (contentEl) contentEl.value = '';
            if (photoUpload) photoUpload.value = '';
            if (photoPreview) {
                photoPreview.innerHTML = '';
            }
            // 刷新列表
            loadMyHistory(empId);
        } else {
            alert('❌ 打卡失败，请重试');
        }
    });
  }

  // 加载当前用户历史
  async function loadMyHistory(empId) {
      const container = document.getElementById('historyContainer');
      if (!container) return;
      
      const allData = await fetchCheckinData();
      const myData = (allData || []).filter(item => item && item.emp_id === empId);
      container.innerHTML = '';

      if (myData.length === 0) {
          container.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">暂无打卡记录</p>';
          return;
      }

      myData.reverse().forEach(item => {
          if (!item) return;
          const div = document.createElement('div');
          div.className = 'history-item';
          div.innerHTML = `
              <div class="time">⏰ ${item.create_time}</div>
              <p><strong>🏢 客户：</strong> ${item.customer_unit}</p>
              <p><strong>📝 内容：</strong> ${item.visit_content}</p>
              ${item.photo ? `<p><strong>🖼️ 照片：</strong><br>${item.photo}</p>` : ''}
          `;
          container.appendChild(div);
      });
  }
});

// ========== 管理员页面 ==========
document.addEventListener('DOMContentLoaded', async function() {
  const dataBody = document.getElementById('dataBody');
  if (!dataBody) return;
  
  // 等页面加载完成后再加载数据
  setTimeout(async function() {
    await loadAllData();
  }, 100);

  const exportBtn = document.getElementById('exportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', async function() {
        await exportAllToCSV();
    });
  }
});

// 导出全部 CSV
async function exportAllToCSV() {
  const allData = await fetchCheckinData();
  if (!allData || !Array.isArray(allData)) return;
  
  // CSV 表头
  let csvContent = "时间,工号,客户单位,拜访内容,有照片\n";
  
  allData.forEach(item => {
      if (!item) return;
      const time = (item.create_time || '').replace(/,/g, ' ');
      const empId = (item.emp_id || '').replace(/,/g, ' ');
      const customer = (item.customer_unit || '').replace(/,/g, ' ');
      const content = (item.visit_content || '').replace(/,/g, ' ');
      const hasPhoto = item.photo && item.photo.length > 0 ? '是' : '否';
      const row = `${time},${empId},${customer},${content},${hasPhoto}\n`;
      csvContent += row;
  });

  // 下载 CSV
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `work-checkin-export-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 加载全部数据到表格
async function loadAllData() {
  const container = document.getElementById('dataBody');
  if (!container) return;
  
  const allData = await fetchCheckinData();
  container.innerHTML = '';

  if (!allData || allData.length === 0) {
    container.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px; color: #999;">暂无数据</td></tr>';
    return;
  }

  allData.reverse().forEach(item => {
      if (!item) return;
      const tr = document.createElement('tr');
      tr.innerHTML = `
          <td>${item.create_time}</td>
          <td>${item.emp_id}</td>
          <td>${item.customer_unit}</td>
          <td>${item.visit_content}</td>
          <td>${item.photo && item.photo.length > 0 ? '有' : '无'}</td>
      `;
      container.appendChild(tr);
  });
}
