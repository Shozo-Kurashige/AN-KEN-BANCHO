// ==========================================
// EstimateService.gs
// マスター、見積、閾値判定、承認用データ管理
// ==========================================

function getMasters() {
  try {
    return createSuccess(Repository.findAll(CONFIG.SHEETS.MASTERS));
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getEstimateItems(projectId) {
  try {
    return createSuccess(Repository.findByField(CONFIG.SHEETS.ESTIMATE_ITEMS, "案件ID", projectId));
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function saveEstimateItem(data) {
  try {
    let result;
    if (data.明細ID) {
      // スプシに既にそのIDが存在するかチェック
      const existing = Repository.findByField(CONFIG.SHEETS.ESTIMATE_ITEMS, "明細ID", data.明細ID);
      
      if (existing.length > 0) {
        // 存在すれば更新
        result = Repository.update(CONFIG.SHEETS.ESTIMATE_ITEMS, "明細ID", data.明細ID, data);
      } else {
        // IDが渡されたがスプシに存在しない場合は新規追加
        result = Repository.insert(CONFIG.SHEETS.ESTIMATE_ITEMS, data);
      }
    } else {
      // IDすら渡されなかった場合はバックエンドで生成して新規追加
      data.明細ID = generateId('EST');
      result = Repository.insert(CONFIG.SHEETS.ESTIMATE_ITEMS, data);
    }
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function deleteEstimateItem(estimateItemId) {
  try {
    const success = Repository.remove(CONFIG.SHEETS.ESTIMATE_ITEMS, "明細ID", estimateItemId);
    if (!success) throw new Error("削除対象が見つかりません");
    return createSuccess({ deleted: true });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 閾値・基準差異の判定ロジック（積算区分対応版）
 */
function evaluateEstimateThreshold(masterId, inputUnitPrice, inputLabor) {
  try {
    const masters = Repository.findByField(CONFIG.SHEETS.MASTERS, "工事項目ID", masterId);
    if (!masters.length) throw new Error("マスターが見つかりません");
    const master = masters[0];
    
    const category = master["積算区分"] || "材料"; // 未設定時は「材料」扱い
    
    const evalResult = {
      category: category,
      unitPriceStatus: "withinRange",
      laborStatus: "withinRange",
      standardUnitPrice: master["標準単価"],
      standardLabor: master["標準人工"],
      requiresReason: false,
      differenceRates: {},
      requiredConditions: master["確認必須条件"] || "",
      relatedTrades: master["関連工種"] || ""
    };

    const upper = Number(master["上限閾値"]) || 0.1; // デフォルト10%
    const lower = Number(master["下限閾値"]) || -0.1; // デフォルト-10%

    // 【人工区分の判定】予定人工と標準人工を比較
    if (category === "人工" && Number(master["標準人工"]) > 0 && inputLabor !== undefined) {
      const stdLabor = Number(master["標準人工"]);
      const diffRate = (inputLabor - stdLabor) / stdLabor;
      evalResult.differenceRates.labor = Math.round(diffRate * 100);
      
      if (diffRate > upper) evalResult.laborStatus = "aboveThreshold";
      if (diffRate < lower) evalResult.laborStatus = "belowThreshold";
    }

    // 【材料・経費区分の判定】入力単価と標準単価を比較
    if ((category === "材料" || category === "経費") && Number(master["標準単価"]) > 0 && inputUnitPrice !== undefined) {
      const stdPrice = Number(master["標準単価"]);
      const diffRate = (inputUnitPrice - stdPrice) / stdPrice;
      evalResult.differenceRates.unitPrice = Math.round(diffRate * 100);
      
      if (diffRate > upper) evalResult.unitPriceStatus = "aboveThreshold";
      if (diffRate < lower) evalResult.unitPriceStatus = "belowThreshold";
    }

    if (evalResult.laborStatus !== "withinRange" || evalResult.unitPriceStatus !== "withinRange") {
      evalResult.requiresReason = true;
    }

    return createSuccess(evalResult);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

/**
 * 見積理由の保存（関連現況ID・関連課題IDの保存対応）
 */
function saveEstimateReason(data) {
  try {
    // data には { 案件ID, 明細ID, 理由カテゴリID, 差異理由, 関連現況ID, 関連課題ID } が渡ってくる想定
    const result = Repository.insert(CONFIG.SHEETS.ESTIMATE_REASONS, data);
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function getApprovalSummary(projectId) {
  try {
    const reasons = Repository.findByField(CONFIG.SHEETS.ESTIMATE_REASONS, "案件ID", projectId);
    const allIssues = Repository.findByField(CONFIG.SHEETS.ISSUES, "案件ID", projectId);
    const criticalIssues = allIssues.filter(issue => 
      issue["重要度"] === "高" && issue["ステータス"] === "未確認"
    );

    return createSuccess({
      outOfStandardItems: reasons,
      criticalUnconfirmedIssues: criticalIssues
    });
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}

function saveApproval(data) {
  try {
    data.日時 = getCurrentDateTime();
    const result = Repository.insert(CONFIG.SHEETS.APPROVALS, data);
    updateProjectStatus(data.案件ID, "承認");
    return createSuccess(result);
  } catch (e) {
    return createError(CONFIG.ERROR_CODES.SYSTEM_ERROR, e.message);
  }
}