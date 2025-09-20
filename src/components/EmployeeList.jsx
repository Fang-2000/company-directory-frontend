import React from 'react';

export default function EmployeeList({ employees, onOpenDetail }) {
  if (!employees.length) {
    return <div className="empty">没有匹配的员工</div>;
  }

  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>
            <th>姓名</th>
            <th>职位</th>
            <th>部门</th>
            <th>电话</th>
            <th>邮箱</th>
            <th style={{ width: 100 }}>操作</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.name}</td>
              <td>{emp.title}</td>
              <td>{emp.department}</td>
              <td>{emp.phone}</td>
              <td>{emp.email}</td>
              <td>
                <button className="btn" onClick={() => onOpenDetail(emp)}>
                  详情
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}



