// ==========================================
// Utils.gs (共通便利ツール・レスポンス生成)
// ==========================================

/**
 * API成功時のレスポンスを生成
 */
function createSuccess(data) {
  return {
    success: true,
    data: data
  };
}

/**
 * APIエラー時のレスポンスを生成
 */
function createError(code, message) {
  return {
    success: false,
    error: {
      code: code,
      message: message
    }
  };
}

/**
 * サーバー側の共通ID生成（一意性優先のためUUIDベース）
 */
function generateId(prefix) {
  return prefix + '_' + Utilities.getUuid();
}

/**
 * オブジェクトをヘッダーの順序に合わせて配列に変換する
 */
function objectToArray(obj, headers) {
  return headers.map(header => (obj[header] !== undefined ? obj[header] : ""));
}

/**
 * 簡易パフォーマンス計測ロジック
 */
function measureExecutionTime(label, func) {
  const start = new Date().getTime();
  const result = func();
  const end = new Date().getTime();
  Logger.log(`[PERF] ${label} 処理時間: ${end - start} ms`);
  return result;
}
/**
 * シートのデータをヘッダーをキーとしたオブジェクトの配列に変換する
 */
function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  // データがヘッダー行しかない、または空の場合は空配列を返す
  if (data.length <= 1) return [];
  
  const headers = data[0];
  const rows = data.slice(1);
  
  return rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] !== "" ? row[index] : null; // 空文字はnull等にするかはお好みですが、基本はこのままでOK
    });
    return obj;
  });
}