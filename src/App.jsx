import React, { useEffect, useMemo, useState } from 'react';
//导入自定义组件和API
import EmployeeList from './components/EmployeeList.jsx';
import EmployeeDetailModal from './components/EmployeeDetailModal.jsx';
import { fetchEmployees, updateEmployee, createEmployee, deleteEmployee } from './api/employees.js';
import { getDataSourceInfo, resetDataSource } from './api/dataSource.js';

export default function App() {
  //useState hooks 状态管理
  const [employees, setEmployees] = useState([]);
  //姓名搜素
  const [query, setQuery] = useState('');
  //当前被选中/正在编辑的员工对象
  const [selected, setSelected] = useState(null);
  //员工详情框
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [dataSourceInfo, setDataSourceInfo] = useState({ current: null, isBackend: false, isMock: false });

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetchEmployees({ page, size, query });
        setEmployees(resp.content || []);
        setTotal(resp.total ?? (resp.content ? resp.content.length : 0));
        
        // 更新数据源信息
        setDataSourceInfo(getDataSourceInfo());
      } catch (e) {
        console.error(e);
        alert('加载员工列表失败');
      }
    })();
  }, [page, size, query]);

  //基于 employees 和 query 计算一个记忆化的 filtered 列表，用于前端搜索
  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return employees;
    return employees.filter(e =>
      e.name.toLowerCase().includes(text)
    );
  }, [employees, query]);

  //打开详情框
  function handleOpenDetail(employee) {
    console.log('open detail', employee);
    setSelected(employee);
    setShowModal(true);
  }

  //新增员工
  function handleAddEmployee() {
    setSelected(null); // 清空选中，表示新增模式
    setShowModal(true);
  }

  //关闭详情框
  function handleCloseDetail() {
    setSelected(null);
    setShowModal(false);
  }

  //保存员工
  async function handleSave(updated) {
    try {
      let saved;
      if (updated.id) {
        // 编辑模式：更新现有员工
        saved = await updateEmployee(updated.id, updated);
        //基于原员工对象 e，再用 saved 的新数据覆盖相同字段，返回更新后的新对象。
        setEmployees(prev => prev.map(e => (e.id === saved.id ? { ...e, ...saved } : e)));
      } else {
        // 新增模式：创建新员工
        saved = await createEmployee(updated);
        setEmployees(prev => [...prev, saved]);
        setTotal(prev => prev + 1);
      }
      setSelected(null);
      setShowModal(false);
    } catch (e) {
      console.error(e);
      alert('保存失败');
    }
  }

  //删除员工
  async function handleDelete(id) {
    if (!confirm('确定要删除这名员工吗？')) return;
    
    try {
      await deleteEmployee(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      setTotal(prev => prev - 1);
    } catch (e) {
      console.error(e);
      alert('删除失败');
    }
  }

  //重新检测数据源
  async function handleRefreshDataSource() {
    try {
      resetDataSource();
      // 重新加载数据
      const resp = await fetchEmployees({ page, size, query });
      setEmployees(resp.content || []);
      setTotal(resp.total ?? (resp.content ? resp.content.length : 0));
      setDataSourceInfo(getDataSourceInfo());
    } catch (e) {
      console.error(e);
      alert('重新检测数据源失败');
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>企业通讯录</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            fontSize: '12px', 
            color: dataSourceInfo.isBackend ? '#28a745' : '#ffc107',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: dataSourceInfo.isBackend ? '#28a745' : '#ffc107',
              display: 'inline-block'
            }}></span>
            {dataSourceInfo.isBackend ? '后端数据库' : '本地Mock数据'}
          </div>
          <button 
            className="btn" 
            onClick={handleRefreshDataSource}
            style={{ fontSize: '12px', padding: '4px 8px' }}
            title="重新检测数据源"
          >
            🔄
          </button>
        </div>
        <input
          className="search"
          placeholder="按姓名搜索..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button className="btn primary" onClick={handleAddEmployee}>
          + 新增员工
        </button>
      </header>

      <EmployeeList 
        employees={filtered} 
        onOpenDetail={handleOpenDetail} 
        onDelete={handleDelete}
      />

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
        open={showModal}
        employee={selected}
        onClose={handleCloseDetail}
        onSave={handleSave}
      />
    </div>
  );
}



