// ============================================================================
// TRANG WEB QUẢN TRỊ BẢN QUYỀN & PHÁT HÀNH THUẦN 100% TRÊN GITHUB REST API
// Kho mặc định: TLU-NuNu/ISO-HODAP-Tool (nhánh main)
// Đọc & Ghi trực tiếp licenses.json, version.json và đọc yêu cầu từ GitHub Issues
// ============================================================================

let ghConfig = { owner: "TLU-NuNu", repo: "ISO-HODAP-Tool", branch: "main", token: "" };
let isDemoMode = false;
let devicesCache = [];
let licensesFileSha = null;
let versionFileSha = null;

const DEMO_DEVICES = [
  {
    hwid: "CAD-B044-7ACD-D353",
    ten_nguoi_dung: "Quản trị viên (Máy chủ công cụ)",
    phong_ban: "Phòng CGCN3 - Thủy lợi Hồ đập",
    trang_thai: "DaDuyet",
    ngay_het_han: "2027-12-31",
    doi_cad: "AutoCAD 2007, AutoCAD 2024",
    updated_at: "2026-12-30",
  },
  {
    hwid: "CAD-4D12-77A0-9C8E",
    ten_nguoi_dung: "KS. Trần Thị Lan",
    phong_ban: "Đội Địa chất Công trình",
    trang_thai: "ChoDuyet",
    ngay_het_han: "2027-12-31",
    doi_cad: "AutoCAD 2022",
    updated_at: "2026-12-30",
  },
  {
    hwid: "CAD-11B9-3E05-6F22",
    ten_nguoi_dung: "KS. Lê Hoàng Nam",
    phong_ban: "Phòng Kết cấu Thủy công",
    trang_thai: "Khoa",
    ngay_het_han: "2026-06-30",
    doi_cad: "AutoCAD 2018",
    updated_at: "2026-11-10",
  },
];

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("ghOwner").value = localStorage.getItem("iso_gh_owner") || "TLU-NuNu";
  document.getElementById("ghRepo").value = localStorage.getItem("iso_gh_repo") || "ISO-HODAP-Tool";
  document.getElementById("ghBranch").value = localStorage.getItem("iso_gh_branch") || "main";
  document.getElementById("ghToken").value = localStorage.getItem("iso_gh_token") || "";
  document.getElementById("verDate").value = new Date().toISOString().slice(0, 10);
});

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const binary = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function ghHeaders() {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${ghConfig.token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function showError(msg) {
  const el = document.getElementById("loginError");
  el.textContent = msg;
  el.classList.remove("hidden");
}

async function ghGetFile(path) {
  const url = `https://api.github.com/repos/${ghConfig.owner}/${ghConfig.repo}/contents/${path}?ref=${ghConfig.branch}&t=${Date.now()}`;
  const resp = await fetch(url, { headers: ghHeaders(), cache: "no-store" });
  if (resp.status === 404) return { exists: false, sha: null, content: null };
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return { exists: true, sha: data.sha, content: base64ToUtf8(data.content || "") };
}

async function ghPutFile(path, textContent, sha, commitMsg) {
  const url = `https://api.github.com/repos/${ghConfig.owner}/${ghConfig.repo}/contents/${path}`;
  const body = {
    message: commitMsg,
    content: utf8ToBase64(textContent),
    branch: ghConfig.branch,
  };
  if (sha) body.sha = sha;
  const resp = await fetch(url, {
    method: "PUT",
    headers: { ...ghHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return data.content?.sha || null;
}

async function handleLogin() {
  const owner = document.getElementById("ghOwner").value.trim();
  const repo = document.getElementById("ghRepo").value.trim();
  const branch = document.getElementById("ghBranch").value.trim() || "main";
  const token = document.getElementById("ghToken").value.trim();

  if (!owner || !repo || !token) {
    showError("Vui lòng nhập đầy đủ Chủ sở hữu, Tên kho và Mã khóa cá nhân (GitHub Token).");
    return;
  }

  ghConfig = { owner, repo, branch, token };
  try {
    // Xác thực quyền truy cập kho GitHub
    const check = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: ghHeaders() });
    if (!check.ok) {
      const e = await check.json().catch(() => ({}));
      showError(`Không thể kết nối kho ${owner}/${repo}: ${e.message || check.status}`);
      return;
    }
    const repoInfo = await check.json();
    if (repoInfo.permissions && repoInfo.permissions.push === false) {
      showError("Token này chỉ có quyền đọc, chưa có quyền Ghi (Contents: Read and write) vào kho!");
      return;
    }

    localStorage.setItem("iso_gh_owner", owner);
    localStorage.setItem("iso_gh_repo", repo);
    localStorage.setItem("iso_gh_branch", branch);
    localStorage.setItem("iso_gh_token", token);

    isDemoMode = false;
    document.getElementById("loginError").classList.add("hidden");
    activateDashboard(`GitHub: ${owner}/${repo}`);
    await loadAllFromGithub();
  } catch (err) {
    showError("Lỗi kết nối GitHub: " + err.message);
  }
}

function enterDemoMode() {
  isDemoMode = true;
  devicesCache = JSON.parse(JSON.stringify(DEMO_DEVICES));
  activateDashboard("Chế độ Xem thử (Demo)");
  renderDevicesTable();
  document.getElementById("verLatest").value = "1.0.0";
  document.getElementById("verUrl").value =
    "https://github.com/TLU-NuNu/ISO-HODAP-Tool/releases/download/v1.0.0/Tool_v1.0.0.zip";
  document.getElementById("verBroadcast").value =
    "Thông báo: Áp dụng thống nhất chuẩn Layer và khung tên ISO-HODAP toàn phòng.";
  document.getElementById("verChangelog").value =
    "- Đồng bộ 17 Layer chuẩn Thủy lợi - Hồ đập\n- Bổ sung 10 mẫu Hatch địa chất\n- Khung tên A3/A1 tự chỉnh DIMSCALE và LTSCALE";
}

function activateDashboard(statusText) {
  document.getElementById("loginCard").classList.add("hidden");
  document.getElementById("dashboardArea").classList.remove("hidden");
  document.getElementById("btnLogout").classList.remove("hidden");
  document.getElementById("connectionBadge").textContent = statusText;
}

function handleLogout() {
  document.getElementById("dashboardArea").classList.add("hidden");
  document.getElementById("btnLogout").classList.add("hidden");
  document.getElementById("loginCard").classList.remove("hidden");
  document.getElementById("connectionBadge").textContent = "Chưa kết nối";
}

async function loadAllFromGithub() {
  if (isDemoMode) {
    renderDevicesTable();
    return;
  }
  try {
    // 1. Đọc licenses.json
    const licRes = await ghGetFile("licenses.json");
    licensesFileSha = licRes.sha;
    if (licRes.exists && licRes.content) {
      const parsed = JSON.parse(licRes.content);
      devicesCache = Array.isArray(parsed.devices) ? parsed.devices : Array.isArray(parsed) ? parsed : [];
    } else {
      devicesCache = [];
    }
    renderDevicesTable();

    // 2. Đọc version.json
    const verRes = await ghGetFile("version.json");
    versionFileSha = verRes.sha;
    if (verRes.exists && verRes.content) {
      const v = JSON.parse(verRes.content);
      document.getElementById("verLatest").value = v.latest_version || "1.0.0";
      document.getElementById("verDate").value = v.release_date || new Date().toISOString().slice(0, 10);
      document.getElementById("verUrl").value = v.download_url || "";
      document.getElementById("verBroadcast").value = v.broadcast_msg || "";
      document.getElementById("verChangelog").value = v.changelog || "";
    }

    // 3. Quét thêm các yêu cầu mới trên GitHub Issues
    await loadPendingIssues();
  } catch (err) {
    alert("Lỗi tải dữ liệu từ GitHub: " + err.message);
  }
}

async function loadPendingIssues() {
  if (isDemoMode) return;
  try {
    const url = `https://api.github.com/repos/${ghConfig.owner}/${ghConfig.repo}/issues?state=open&per_page=30&t=${Date.now()}`;
    const resp = await fetch(url, { headers: ghHeaders(), cache: "no-store" });
    if (!resp.ok) return;
    const issues = await resp.json();
    const hwidIssues = (issues || []).filter((it) => !it.pull_request && /CAD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}/i.test(it.title + " " + (it.body || "")));

    const card = document.getElementById("issuesCard");
    const box = document.getElementById("issuesList");
    if (hwidIssues.length === 0) {
      card.classList.add("hidden");
      return;
    }
    card.classList.remove("hidden");
    box.innerHTML = "";
    for (const iss of hwidIssues) {
      const combined = `${iss.title}\n${iss.body || ""}`;
      const mHwid = combined.match(/CAD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}/i);
      const hwid = mHwid ? mHwid[0].toUpperCase() : "";
      const mName = (iss.body || "").match(/Họ và tên nhân sự\*\*:\s*(.+)/i);
      const mDept = (iss.body || "").match(/Phòng \/ Đội thiết kế\*\*:\s*(.+)/i);
      const mCad = (iss.body || "").match(/Các đời AutoCAD\*\*:\s*(.+)/i);
      const uname = mName ? mName[1].trim() : iss.user?.login || "Nhân sự mới";
      const dept = mDept ? mDept[1].trim() : "";
      const cad = mCad ? mCad[1].trim() : "";

      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #fde68a;background:#fffbeb;border-radius:6px;margin-bottom:8px;gap:10px;flex-wrap:wrap;";
      row.innerHTML = `
        <div>
          <span class="hwid-code">${escapeHtml(hwid)}</span>
          <strong style="margin-left:8px;">${escapeHtml(uname)}</strong>
          <span style="color:#64748b;font-size:0.86rem;margin-left:6px;">${escapeHtml(dept)} ${cad ? `(${escapeHtml(cad)})` : ""}</span>
        </div>
        <button class="btn btn-sm btn-approve" onclick="approveFromIssue(${iss.number}, '${escapeHtml(hwid)}', '${escapeHtml(uname)}', '${escapeHtml(dept)}', '${escapeHtml(cad)}')">
          Duyệt +1 Năm &amp; Đóng yêu cầu
        </button>
      `;
      box.appendChild(row);
    }
  } catch (_) {}
}

async function approveFromIssue(issueNum, hwid, uname, dept, cad) {
  const existingIdx = devicesCache.findIndex((d) => d.hwid.toUpperCase() === hwid.toUpperCase());
  const rec = {
    hwid: hwid.toUpperCase(),
    ten_nguoi_dung: uname,
    phong_ban: dept,
    trang_thai: "DaDuyet",
    ngay_het_han: oneYearFromToday(),
    doi_cad: cad,
    updated_at: new Date().toISOString().slice(0, 10),
  };
  if (existingIdx >= 0) devicesCache[existingIdx] = rec;
  else devicesCache.unshift(rec);

  const ok = await saveLicensesToGithub(`Duyet thiet bi ${hwid} (${uname})`);
  if (ok) {
    // Đóng GitHub Issue đã xử lý
    await fetch(`https://api.github.com/repos/${ghConfig.owner}/${ghConfig.repo}/issues/${issueNum}`, {
      method: "PATCH",
      headers: { ...ghHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ state: "closed" }),
    }).catch(() => {});
    await loadPendingIssues();
  }
}

async function saveLicensesToGithub(commitMsg) {
  renderDevicesTable();
  if (isDemoMode) return true;
  try {
    const payload = {
      updated_at: new Date().toISOString(),
      devices: devicesCache,
    };
    licensesFileSha = await ghPutFile(
      "licenses.json",
      JSON.stringify(payload, null, 2) + "\n",
      licensesFileSha,
      commitMsg
    );
    return true;
  } catch (err) {
    alert("Lỗi lưu licenses.json lên GitHub: " + err.message + "\nHãy bấm 'Tải lại từ GitHub' rồi thử lại.");
    return false;
  }
}

function updateStats() {
  document.getElementById("statTotal").textContent = devicesCache.length;
  document.getElementById("statPending").textContent = devicesCache.filter((d) => d.trang_thai === "ChoDuyet").length;
  document.getElementById("statActive").textContent = devicesCache.filter((d) => d.trang_thai === "DaDuyet").length;
  document.getElementById("statBlocked").textContent = devicesCache.filter((d) => d.trang_thai === "Khoa").length;
}

function statusLabel(st) {
  if (st === "DaDuyet") return "Đã duyệt";
  if (st === "Khoa") return "Đã khóa";
  return "Chờ duyệt";
}

function renderDevicesTable() {
  updateStats();
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const filter = document.getElementById("filterStatus").value;
  const tbody = document.getElementById("devicesTableBody");
  tbody.innerHTML = "";

  const filtered = devicesCache.filter((item) => {
    if (filter !== "ALL" && item.trang_thai !== filter) return false;
    if (!q) return true;
    const hay = `${item.hwid} ${item.ten_nguoi_dung} ${item.phong_ban} ${item.doi_cad || ""}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:22px;">Không có thiết bị nào phù hợp.</td></tr>`;
    return;
  }

  for (const d of filtered) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="hwid-code">${escapeHtml(d.hwid)}</span></td>
      <td>
        <strong>${escapeHtml(d.ten_nguoi_dung || "(Chưa rõ tên)")}</strong><br/>
        <span style="font-size:0.82rem;color:#64748b;">${escapeHtml(d.phong_ban || "")}</span>
      </td>
      <td><span class="badge badge-${escapeHtml(d.trang_thai)}">${statusLabel(d.trang_thai)}</span></td>
      <td>${escapeHtml(d.ngay_het_han || "-")}</td>
      <td style="font-size:0.84rem;color:#475569;">${escapeHtml(d.doi_cad || "")}</td>
      <td style="font-size:0.84rem;">${escapeHtml(d.updated_at || "-")}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn-sm btn-approve" onclick="approveDevice('${escapeHtml(d.hwid)}')">Duyệt +1 Năm</button>
          <button class="btn btn-sm btn-date" onclick="changeExpireDate('${escapeHtml(d.hwid)}', '${escapeHtml(d.ngay_het_han || "")}')">Đặt hạn</button>
          <button class="btn btn-sm btn-block" onclick="blockDevice('${escapeHtml(d.hwid)}')">Khóa</button>
          <button class="btn btn-sm btn-secondary" onclick="deleteDevice('${escapeHtml(d.hwid)}')">Xóa</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function oneYearFromToday() {
  const dt = new Date();
  dt.setFullYear(dt.getFullYear() + 1);
  return dt.toISOString().slice(0, 10);
}

async function updateDeviceFields(hwid, patch, commitMsg) {
  const idx = devicesCache.findIndex((x) => x.hwid === hwid);
  if (idx >= 0) {
    Object.assign(devicesCache[idx], patch, { updated_at: new Date().toISOString().slice(0, 10) });
    await saveLicensesToGithub(commitMsg);
  }
}

async function approveDevice(hwid) {
  await updateDeviceFields(hwid, { trang_thai: "DaDuyet", ngay_het_han: oneYearFromToday() }, `Duyet +1 nam cho ${hwid}`);
}

async function blockDevice(hwid) {
  if (!confirm(`Bạn chắc chắn muốn KHÓA / THU HỒI quyền sử dụng của máy ${hwid}?`)) return;
  await updateDeviceFields(hwid, { trang_thai: "Khoa" }, `Khoa thiet bi ${hwid}`);
}

async function changeExpireDate(hwid, currentVal) {
  const nextVal = prompt(`Nhập ngày hết hạn mới (YYYY-MM-DD) cho máy ${hwid}:`, currentVal || oneYearFromToday());
  if (!nextVal) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nextVal.trim())) {
    alert("Định dạng ngày không hợp lệ! Ví dụ đúng: 2027-12-31");
    return;
  }
  await updateDeviceFields(hwid, { ngay_het_han: nextVal.trim(), trang_thai: "DaDuyet" }, `Gia han ${hwid} den ${nextVal.trim()}`);
}

async function deleteDevice(hwid) {
  if (!confirm(`Xóa hoàn toàn thiết bị ${hwid} khỏi danh sách?`)) return;
  devicesCache = devicesCache.filter((x) => x.hwid !== hwid);
  await saveLicensesToGithub(`Xoa thiet bi ${hwid}`);
}

async function openAddDeviceModal() {
  const raw = prompt(
    "Nhập mã HWID (ví dụ: CAD-8F3A-9921-4B1C)\nHOẶC dán nguyên tin nhắn nhân viên gửi qua Zalo:"
  );
  if (!raw) return;

  // Tự động bóc tách nếu quản trị viên dán nguyên dòng tin nhắn từ ToolManager
  const mHwid = raw.match(/CAD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}/i);
  const hwid = (mHwid ? mHwid[0] : raw.trim()).toUpperCase();
  const mName = raw.match(/Ho ten:\s*([^|]+)/i);
  const mDept = raw.match(/Phong:\s*([^|]+)/i);
  const mCad = raw.match(/CAD:\s*([^|]+)/i);

  const name = mName ? mName[1].trim() : prompt("Nhập họ tên nhân sự sử dụng:", "KS. Nhân sự mới") || "";
  const dept = mDept ? mDept[1].trim() : prompt("Nhập Phòng / Đội thiết kế:", "Phòng CGCN3") || "";
  const cad = mCad ? mCad[1].trim() : "";

  const rec = {
    hwid,
    ten_nguoi_dung: name,
    phong_ban: dept,
    trang_thai: "DaDuyet",
    ngay_het_han: oneYearFromToday(),
    doi_cad: cad,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  const idx = devicesCache.findIndex((x) => x.hwid === hwid);
  if (idx >= 0) devicesCache[idx] = rec;
  else devicesCache.unshift(rec);

  await saveLicensesToGithub(`Them va duyet thiet bi ${hwid}`);
}

function collectVersionPayload() {
  return {
    latest_version: document.getElementById("verLatest").value.trim() || "1.0.0",
    release_date: document.getElementById("verDate").value || new Date().toISOString().slice(0, 10),
    changelog: document.getElementById("verChangelog").value,
    download_url: document.getElementById("verUrl").value.trim(),
    broadcast_msg: document.getElementById("verBroadcast").value.trim(),
  };
}

async function saveVersionConfig() {
  const payload = collectVersionPayload();
  if (isDemoMode) {
    alert(`[Chế độ Demo] Mô phỏng lưu version.json (v${payload.latest_version}) thành công!`);
    return;
  }
  try {
    versionFileSha = await ghPutFile(
      "version.json",
      JSON.stringify(payload, null, 2) + "\n",
      versionFileSha,
      `Phat hanh phien ban v${payload.latest_version}`
    );
    alert(`Đã cập nhật trực tiếp version.json (v${payload.latest_version}) lên GitHub thành công!`);
  } catch (err) {
    alert("Lỗi lưu version.json lên GitHub: " + err.message);
  }
}

function downloadVersionJson() {
  const payload = collectVersionPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "version.json";
  a.click();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
