// ==========================================
// Code.gs
// エントリーポイント・テスト用関数
// ==========================================

/**
 * 動作確認用テスト関数
 * GASエディタから直接実行し、ログで結果を確認可能。
 */
function testBackendAPI() {
  const targetProjectId = "P_001"; // ステップ1で作成した藏重邸
  
  Logger.log("=== 案件一覧取得 ===");
  Logger.log(JSON.stringify(getProjects(), null, 2));
  
  Logger.log("=== 案件詳細取得 ===");
  Logger.log(JSON.stringify(getProjectDetail(targetProjectId), null, 2));

  Logger.log("=== 見積閾値判定 (マスター: M_KIT_001, 人工: 4) ===");
  const evalRes = evaluateEstimateThreshold("M_KIT_001", 0, 4);
  Logger.log(JSON.stringify(evalRes, null, 2));

  if (evalRes.success && evalRes.data.requiresReason) {
    Logger.log("=== 差異理由の保存 ===");
    const reasonRes = saveEstimateReason({
      案件ID: targetProjectId,
      明細ID: "TEST_EST_001",
      理由カテゴリID: "RC_001",
      差異理由: "3階階段搬入のため人工追加",
      // ★今回追加した関連IDのテストデータを追加
      関連現況ID: "COND_002", 
      関連課題ID: "ISSUE_001" 
    });
    Logger.log(JSON.stringify(reasonRes, null, 2));
  }

  Logger.log("=== 承認用サマリー取得 ===");
  Logger.log(JSON.stringify(getApprovalSummary(targetProjectId), null, 2));

  Logger.log("=== 実績差異イベント登録 ===");
  const varRes = saveVarianceEvent({
    案件ID: targetProjectId,
    明細ID: "TEST_EST_001",
    理由カテゴリID: "RC_001",
    差異理由: "階段の踊り場が想定より狭く、追加人員が必要だった",
    責任区分: "事前確認困難"
  });
  Logger.log(JSON.stringify(varRes, null, 2));

  Logger.log("=== 振り返り比較取得 ===");
  Logger.log(JSON.stringify(getReviewComparison(targetProjectId), null, 2));
}