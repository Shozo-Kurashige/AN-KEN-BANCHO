// ==========================================
// Repository.gs (キャッシュ対応版)
// ==========================================
const Repository = {
  _cache: {},

  getSpreadsheet: function() {
    return SpreadsheetApp.getActiveSpreadsheet();
  },
  
  getSheet: function(sheetName) {
    const sheet = this.getSpreadsheet().getSheetByName(sheetName);
    if (!sheet) throw new Error(`Sheet not found: ${sheetName}`);
    return sheet;
  },

  findAll: function(sheetName) {
    if (this._cache[sheetName]) {
      return this._cache[sheetName];
    }
    return measureExecutionTime(`Repository.findAll(${sheetName})`, () => {
      const sheet = this.getSheet(sheetName);
      const data = sheetToObjects(sheet);
      this._cache[sheetName] = data;
      return data;
    });
  },

  findByField: function(sheetName, fieldName, value) {
    const records = this.findAll(sheetName);
    return records.filter(record => record[fieldName] === value);
  },

  insert: function(sheetName, dataObj) {
    const sheet = this.getSheet(sheetName);
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const newRow = objectToArray(dataObj, headers);
    sheet.appendRow(newRow);
    delete this._cache[sheetName];
    return dataObj;
  },

  update: function(sheetName, idField, idValue, updateObj) {
    const sheet = this.getSheet(sheetName);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const idIndex = headers.indexOf(idField);
    
    if (idIndex === -1) throw new Error(`ID field ${idField} not found in ${sheetName}`);

    let targetRowIndex = -1;
    for (let i = 1; i < data.length; i++) {
      if (data[i][idIndex] === idValue) {
        targetRowIndex = i + 1;
        break;
      }
    }

    if (targetRowIndex === -1) {
      throw new Error(`Record with ${idField} = ${idValue} not found`);
    }

    const currentRow = data[targetRowIndex - 1];
    let mergedObj = {};
    headers.forEach((header, idx) => {
      mergedObj[header] = currentRow[idx];
    });
    Object.assign(mergedObj, updateObj);

    const updatedRowArray = objectToArray(mergedObj, headers);
    sheet.getRange(targetRowIndex, 1, 1, headers.length).setValues([updatedRowArray]);
    
    delete this._cache[sheetName];
    return mergedObj;
  },

  remove: function(sheetName, idField, idValue) {
    const sheet = this.getSheet(sheetName);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const idIndex = headers.indexOf(idField);
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][idIndex] === idValue) {
        sheet.deleteRow(i + 1);
        delete this._cache[sheetName];
        return true;
      }
    }
    return false;
  }
};