export function getDataFromEntity(returnObject: any, dataObject: any) {
  Object.keys(dataObject).forEach((key: string) => {
    returnObject[key] = dataObject[key];
  });

  return returnObject;
}
