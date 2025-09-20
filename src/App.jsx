import React, { useEffect, useMemo, useState } from 'react';
import EmployeeList from './components/EmployeeList.jsx';
import EmployeeDetailModal from './components/EmployeeDetailModal.jsx';
import { fetchEmployees, updateEmployee } from './api/employees.js';

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetchEmployees({ page, size, query });
        setEmployees(resp.content || []);
        setTotal(resp.total ?? (resp.content ? resp.content.length : 0));
      } catch (e) {
        console.error(e);
        alert('加载员工列表失败');
      }
    })();
  }, [page, size, query]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return employees;
    return employees.filter(e =>
      e.name.toLowerCase().includes(text)
    );
  }, [employees, query]);

  function handleOpenDetail(employee) {
    setSelected(employee);
  }

  function handleCloseDetail() {
    setSelected(null);
  }

  async function handleSave(updated) {
    try {
      const saved = await updateEmployee(updated.id, updated);
      setEmployees(prev => prev.map(e => (e.id === saved.id ? { ...e, ...saved } : e)));
      setSelected(null);
    } catch (e) {
      console.error(e);
      alert('保存失败');
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>企业通讯录</h1>
        <input
          className="search"
          placeholder="按姓名搜索..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </header>

      <EmployeeList employees={filtered} onOpenDetail={handleOpenDetail} />

      <div className="pagination" style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className="btn" disabled={page <= 0} onClick={() => setPage(p => Math.max(0, p - 1))}>上一页</button>
        <span>第 {page + 1} 页 / 共 {Math.max(1, Math.ceil(total / size))} 页</span>
        <button className="btn" disabled={(page + 1) * size >= total} onClick={() => setPage(p => p + 1)}>下一页</button>
        <select value={size} onChange={e => { setPage(0); setSize(Number(e.target.value)); }}>
          <option value={5}>每页 5 条</option>
          <option value={10}>每页 10 条</option>
          <option value={20}>每页 20 条</option>
        </select>
      </div>

      <EmployeeDetailModal
        open={!!selected}
        employee={selected}
        onClose={handleCloseDetail}
        onSave={handleSave}
      />
    </div>
  );
}



