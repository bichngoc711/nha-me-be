export function parseObjectDataWithoutIdField(
  resultObject: any,
  dataObject: any,
) {
  Object.keys(dataObject).forEach((key) => {
    if (!key.includes('Id') && !key.includes('ID') && !key.includes('id')) {
      resultObject[key] = dataObject[key];
    }
  });

  return resultObject;
}
