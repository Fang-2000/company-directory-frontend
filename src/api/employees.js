const BASE = "/api/employees";

export async function fetchEmployees({ page = 0, size = 10, query = "" } = {}) {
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
	const res = await fetch(BASE, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload)
	});
	if (!res.ok) throw new Error("新增员工失败");
	return res.json();
}

export async function updateEmployee(id, payload) {
	const res = await fetch(`${BASE}/${id}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload)
	});
	if (!res.ok) throw new Error("更新员工失败");
	return res.json();
}

export async function deleteEmployee(id) {
	const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
	if (!res.ok) throw new Error("删除员工失败");
	return true;
}


