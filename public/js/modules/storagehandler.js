function AppendStorage(value, valueContainerKey)
{
    if (!localStorage.getItem(valueContainerKey)) localStorage[valueContainerKey] = JSON.stringify([value]);
    else
    {
        let valueArray = JSON.parse(localStorage[valueContainerKey]);
        valueArray.push(value);
        localStorage[valueContainerKey] = JSON.stringify(valueArray);
    }
}

function WriteStorage(value, key)
{
    localStorage[key] = JSON.stringify(value);
}

function ReadStorage(key)
{
    return JSON.parse(localStorage.getItem(key));
}

/**GET: /M01087633/document/?qid=idValue */
async function GetDocument(document, idValue, id)
{
    try{
        const response = await fetch(`/M01087633/${document}/q?${id}=${idValue}`);
        if (!response.ok) return;

        const responseData = await response.json();
        return await responseData;
    }
    catch(err) {console.log(err);}
}

function UpdateStorage(key, keyID, value, valueID)
{
    let values = ReadStorage(key);
    if (values === null) return;

    for(let i = 0; i < values.length; i++)
    {
        if (values[i][keyID] == valueID) 
        {
            values[i] = value;
            break;
        }
    }
    
    WriteStorage(values, key);
}

function DeleteStorage(key, keyID, value, valueID)
{
    let values = ReadStorage(key);
    if (values === null) return;

    values = values.filter(element => {element[keyID] != valueID});
    WriteStorage(values, key);
}

export { AppendStorage, WriteStorage, ReadStorage, UpdateStorage, DeleteStorage, GetDocument };