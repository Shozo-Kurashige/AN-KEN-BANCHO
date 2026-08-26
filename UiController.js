// ==========================================
// UiController.gs
// ==========================================
function doGet() {
return HtmlService.createTemplateFromFile('Index')

.evaluate()
.setTitle('案件番長')
.addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

function include(filename) {
return HtmlService.createHtmlOutputFromFile(filename).getContent();
} 