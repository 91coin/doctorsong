/**
 * 宋医生知识库 - 数据管理
 */

// 数据存储
let prescriptions = [];
let cases = [];
let articles = [];
let lessons = [];

// 从 localStorage 加载
function loadFromStorage() {
  const saved = localStorage.getItem('doctorsong-data');
  if (saved) {
    const data = JSON.parse(saved);
    prescriptions = data.prescriptions || [];
    cases = data.cases || [];
    articles = data.articles || [];
    lessons = data.lessons || [];
  }
  
  // 如果是第一次使用，初始化示例数据
  if (prescriptions.length === 0) {
    initializeSampleData();
  }
}

// 保存到 localStorage
function saveToStorage() {
  const data = { prescriptions, cases, articles, lessons };
  localStorage.setItem('doctorsong-data', JSON.stringify(data));
}

// 生成 ID
function generateId(prefix) {
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `${prefix}${dateStr}${random}`;
}

// 初始化示例数据
function initializeSampleData() {
  // 示例药方
  prescriptions = [
    {
      id: generateId('P'),
      title: '桂枝汤',
      category: '方剂',
      tags: ['解表剂', '伤寒论', '经典方'],
      content: '组成：桂枝 9g，白芍 9g，生姜 9g，大枣 3 枚，甘草 6g\n功效：解肌发表，调和营卫\n主治：外感风寒表虚证',
      date: '2026-03-10',
      type: 'prescription'
    },
    {
      id: generateId('P'),
      title: '麻黄汤',
      category: '方剂',
      tags: ['解表剂', '伤寒论', '经典方'],
      content: '组成：麻黄 9g，桂枝 6g，杏仁 9g，甘草 3g\n功效：发汗解表，宣肺平喘\n主治：外感风寒表实证',
      date: '2026-03-10',
      type: 'prescription'
    }
  ];
  
  // 示例病历
  cases = [
    {
      id: generateId('C'),
      title: '感冒医案 - 风寒束表',
      category: '内科',
      tags: ['感冒', '风寒', '医案'],
      content: '患者张某，男，45 岁\n主诉：发热恶寒 3 天\n辨证：风寒束表证\n治法：辛温解表\n方药：桂枝汤加减\n结果：3 剂而愈',
      date: '2026-03-09',
      type: 'case'
    }
  ];
  
  // 示例文章
  articles = [
    {
      id: generateId('A'),
      title: '《伤寒论》桂枝汤证治探讨',
      category: '学术',
      tags: ['伤寒论', '桂枝汤', '学术论文'],
      content: '摘要：本文探讨《伤寒论》中桂枝汤的证治特点...\n关键词：伤寒论；桂枝汤；证治',
      date: '2026-03-08',
      type: 'article'
    }
  ];
  
  saveToStorage();
}

// 添加项目
function addItem(type, item) {
  const newItem = {
    id: generateId(type[0].toUpperCase()),
    ...item,
    date: new Date().toISOString().split('T')[0],
    type
  };
  
  switch(type) {
    case 'prescription':
      prescriptions.unshift(newItem);
      break;
    case 'case':
      cases.unshift(newItem);
      break;
    case 'article':
      articles.unshift(newItem);
      break;
    case 'lesson':
      lessons.unshift(newItem);
      break;
  }
  
  saveToStorage();
  return newItem;
}

// 搜索功能
function search(keyword) {
  const results = [];
  const lowerKeyword = keyword.toLowerCase();
  
  // 搜索所有类型
  [prescriptions, cases, articles, lessons].forEach(items => {
    items.forEach(item => {
      const searchText = `${item.title} ${item.content} ${item.tags.join(' ')}`.toLowerCase();
      if (searchText.includes(lowerKeyword)) {
        results.push(item);
      }
    });
  });
  
  return results;
}

// 获取统计数据
function getStats() {
  return {
    prescriptions: prescriptions.length,
    cases: cases.length,
    articles: articles.length,
    lessons: lessons.length
  };
}

// 获取最近添加
function getRecent(limit = 4) {
  const all = [...prescriptions, ...cases, ...articles, ...lessons];
  return all.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
}

// 按类型获取列表
function getList(type) {
  switch(type) {
    case 'prescription': return prescriptions;
    case 'case': return cases;
    case 'article': return articles;
    case 'lesson': return lessons;
    default: return [];
  }
}
