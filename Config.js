// ==========================================
// Config.gs
// ==========================================
const CONFIG = {
  SHEETS: {
    PROJECTS: "案件",
    CONDITIONS: "現況",
    ISSUES: "確認事項・リスク",
    ESTIMATE_ITEMS: "見積",
    ESTIMATE_REASONS: "見積理由",
    APPROVALS: "承認",
    ACTUALS: "実績",
    VARIANCE_EVENTS: "予実差異",
    CHANGE_ORDERS: "変更・追加",
    INVOICES: "請求",
    REVIEWS: "振り返り",
    RELATED_PROJECTS: "関連事案",
    MASTERS: "マスタ",
    REASON_CATEGORIES: "理由カテゴリ"
  },
  STATUS: {
    PROJECT: ["見積", "承認", "施工", "変更", "請求", "完工"],
    ISSUE: ["未確認", "確認中", "確認済", "見積反映済"],
    ISSUE_IMPORTANCE: ["高", "中", "低"],
    APPROVAL: ["承認", "条件付き承認", "差戻し"]
  },
  ERROR_CODES: {
    NOT_FOUND: "NOT_FOUND",
    VALIDATION_ERROR: "VALIDATION_ERROR",
    SYSTEM_ERROR: "SYSTEM_ERROR"
  }
};