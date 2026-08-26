// ==========================================
// ReviewService.gs
// 振り返り・比較管理
// ==========================================

function getReviewComparison(projectId) {
  try {
    const estimateReasons = Repository.findByField(CONFIG.SHEETS.ESTIMATE_REASONS, "案件ID", projectId);
    const varianceEvents = Repository.findByField(CONFIG.SHEETS.VARIANCE_EVENTS, "案件ID", projectId);
    
    // 理由カテゴリIDをキーにしてグループ化
    const comparison = {};
    
    estimateReasons.forEach(er => {
      const cat = er["理由カテゴリID"];
      if (!comparison[cat]) comparison[cat] = { estimate: [], actual: [] };
      comparison[cat].estimate.push(er);
    });

    varianceEvents.forEach(ve => {
      const cat = ve["理由カテゴリID"];
      if (!comparison[cat]) comparison[cat] = { estimate: [], actual: [] };
      comparison[cat].actual.push(ve);
    });

    return createSuccess(comparison);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function saveReview(data) {
  try {
    const result = Repository.insert(CONFIG.SHEETS.REVIEWS, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}