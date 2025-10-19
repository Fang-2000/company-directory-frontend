//员工详情框

//导入React和useState
//employee 员工对象
//onClose 关闭详情框
//onSave 保存员工
//open 是否打开详情框

import React, { useEffect, useState } from 'react';

export default function EmployeeDetailModal({ open, employee, onClose, onSave }) {
  const [form, setForm] = useState(() => emptyForm());

  useEffect(() => {
    if (employee) {
      setForm({
        id: employee.id,
        name: employee.name || '',
        title: employee.title || '',
        department: employee.department || '',
        phone: employee.phone || '',
        email: employee.email || '',
        address: employee.address || '',
        notes: employee.notes || ''
      });
    } else {
      setForm(emptyForm());
    }
  }, [employee]);

  if (!open) return null;

  function emptyForm() {
    return {
      id: '',
      name: '',
      title: '',
      department: '',
      phone: '',
      email: '',
      address: '',
      notes: ''
    };
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('姓名不能为空');
      return;
    }
    onSave(form);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{employee ? '员工详情' : '新增员工'}</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="grid">
            <label>
              <span>姓名</span>
              <input name="name" value={form.name} onChange={handleChange} />
            </label>
            <label>
              <span>职位</span>
              <input name="title" value={form.title} onChange={handleChange} />
            </label>
            <label>
              <span>部门</span>
              <input name="department" value={form.department} onChange={handleChange} />
            </label>
            <label>
              <span>电话</span>
              <input name="phone" value={form.phone} onChange={handleChange} />
            </label>
            <label>
              <span>邮箱</span>
              <input name="email" value={form.email} onChange={handleChange} />
            </label>
            <label className="col-span-2">
              <span>地址</span>
              <input name="address" value={form.address} onChange={handleChange} />
            </label>
            <label className="col-span-2">
              <span>备注</span>
              <textarea name="notes" rows={3} value={form.notes} onChange={handleChange} />
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn ghost" onClick={onClose}>取消</button>
            <button type="submit" className="btn primary">{employee ? '保存' : '新增'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}



