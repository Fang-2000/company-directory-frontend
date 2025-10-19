import { initialEmployees } from '../data/mockEmployees.js';

// 数据源类型
export const DATA_SOURCE_TYPES = {
  BACKEND: 'backend',
  MOCK: 'mock'
};

// 全局数据源状态
let currentDataSource = null;
let dataSourceCheckPromise = null;

/**
 * 检测后端是否可用
 */
async function checkBackendAvailability() {
  try {
    const response = await fetch('/api/employees?page=0&size=1', {
      method: 'GET',
      signal: AbortSignal.timeout(3000) // 3秒超时
    });
    return response.ok;
  } catch (error) {
    console.warn('后端服务不可用，将使用本地mock数据:', error.message);
    return false;
  }
}

/**
 * 获取当前数据源类型
 */
export async function getDataSource() {
  if (currentDataSource !== null) {
    return currentDataSource;
  }

  // 如果正在检查中，等待检查完成
  if (dataSourceCheckPromise) {
    return await dataSourceCheckPromise;
  }

  // 开始检查后端可用性
  dataSourceCheckPromise = checkBackendAvailability();
  const isBackendAvailable = await dataSourceCheckPromise;
  
  currentDataSource = isBackendAvailable ? DATA_SOURCE_TYPES.BACKEND : DATA_SOURCE_TYPES.MOCK;
  
  console.log(`数据源已设置为: ${currentDataSource === DATA_SOURCE_TYPES.BACKEND ? '后端数据库' : '本地Mock数据'}`);
  
  return currentDataSource;
}

/**
 * 重置数据源检测（用于重新检测）
 */
export function resetDataSource() {
  currentDataSource = null;
  dataSourceCheckPromise = null;
}

/**
 * 获取数据源状态信息
 */
export function getDataSourceInfo() {
  return {
    current: currentDataSource,
    isBackend: currentDataSource === DATA_SOURCE_TYPES.BACKEND,
    isMock: currentDataSource === DATA_SOURCE_TYPES.MOCK
  };
}
