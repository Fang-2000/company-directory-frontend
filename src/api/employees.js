//员工API
import { getDataSource, DATA_SOURCE_TYPES } from './dataSource.js';
import { initialEmployees } from '../data/mockEmployees.js';

const BASE = "/api/employees";

// Mock数据操作函数
function getMockEmployees({ page = 0, size = 10, query = "" } = {}) {
  let filteredEmployees = initialEmployees;
  
  // 应用搜索过滤
  if (query && query.trim()) {
    const searchTerm = query.trim().toLowerCase();
    filteredEmployees = initialEmployees.filter(emp => 
      emp.name.toLowerCase().includes(searchTerm) ||
      emp.title.toLowerCase().includes(searchTerm) ||
      emp.department.toLowerCase().includes(searchTerm) ||
      emp.email.toLowerCase().includes(searchTerm)
    );
  }
  
  // 应用分页
  const startIndex = page * size;
  const endIndex = startIndex + size;
  const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);
  
  return {
    content: paginatedEmployees,
    total: filteredEmployees.length,
    page: page,
    size: size
  };
}

function createMockEmployee(payload) {
  const newEmployee = {
    id: `E${Date.now()}`, // 简单的ID生成
    ...payload
  };
  initialEmployees.push(newEmployee);
  return newEmployee;
}

function updateMockEmployee(id, payload) {
  const index = initialEmployees.findIndex(emp => emp.id === id);
  if (index === -1) {
    throw new Error("员工不存在");
  }
  initialEmployees[index] = { ...initialEmployees[index], ...payload };
  return initialEmployees[index];
}

function deleteMockEmployee(id) {
  const index = initialEmployees.findIndex(emp => emp.id === id);
  if (index === -1) {
    throw new Error("员工不存在");
  }
  initialEmployees.splice(index, 1);
  return true;
}

export async function fetchEmployees({ page = 0, size = 10, query = "" } = {}) {
  const dataSource = await getDataSource();
  
  if (dataSource === DATA_SOURCE_TYPES.MOCK) {
    return getMockEmployees({ page, size, query });
  }
  
  // 使用后端API
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("size", String(size));
  if (query && query.trim()) params.set("query", query.trim());
  const url = `${BASE}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("加载员工列表失败");
  const data = await res.json();
  // 兼容后端未分页：若返回为数组则包装成分页结构
  if (Array.isArray(data)) {
    return { content: data, total: data.length, page: 0, size: data.length || size };
  }
  return data; // 期望为 { content, total, page, size }
}

export async function createEmployee(payload) {
  const dataSource = await getDataSource();
  
  if (dataSource === DATA_SOURCE_TYPES.MOCK) {
    return createMockEmployee(payload);
  }
  
  // 使用后端API
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("新增员工失败");
  return res.json();
}

export async function updateEmployee(id, payload) {
  const dataSource = await getDataSource();
  
  if (dataSource === DATA_SOURCE_TYPES.MOCK) {
    return updateMockEmployee(id, payload);
  }
  
  // 使用后端API
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("更新员工失败");
  return res.json();
}

export async function deleteEmployee(id) {
  const dataSource = await getDataSource();
  
  if (dataSource === DATA_SOURCE_TYPES.MOCK) {
    return deleteMockEmployee(id);
  }
  
  // 使用后端API
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("删除员工失败");
  return true;
}