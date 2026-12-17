/** POST: /M01087633/document*/
async function AppendStorage(document, value)
{
    try{
        const response = await fetch(`/M01087633/${document}`, {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(value)
        });
        if (!response.ok) return;
        
        const responseData = await response.json();
        console.log(responseData);
    }
    catch(err) {console.log("AppendStorage", err);}
}

function WriteStorage(value, key)
{
    localStorage[key] = JSON.stringify(value);
}

function ReadStorage(key)
{
    return JSON.parse(localStorage.getItem(key));
}

/**GET: /M01087633/document/q?id=idValue */
async function GetDocument(document, idValue, id)
{
    try{
        console.log(`/M01087633/${document}/q?${id}=${idValue}`);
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

async function GetWebService(path, key)
{
    try{
        const response = await fetch(`/M01087633/${path}`);
        if (!response.ok) return false;

        const responseData = await response.json();
        return await responseData[key];
    }
    catch(err){console.log(path, err);}
}

async function PostWebService(path, value, key)
{
    try{
        const response = await fetch(`/M01087633/${path}`, {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(value)
        });

        if (!response.ok) return;
        const responseData = await response.json();
        return responseData[key];
    }
    catch(err) {console.log(err);}
}

async function DeleteWebService(path, value, key)
{
    try{
        const response = await fetch(`/M01087633/${path}`, {
            method: "DELETE",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(value)
        });

        if (!response.ok) return;
        const responseData = await response.json();
        return responseData[key];
    }
    catch(err) {console.log(err);}
}

async function FileUpload(file)
{
    try{
        if (file === undefined) return "";
        
        const fileData = new FormData();
        fileData.append("fileUpload", file);
        console.log("File Data: ",fileData);
        const response = await fetch(`/M01087633/upload`, {
            method: "POST",
            body: fileData
        });
        console.log("response: ",response);
        if (!response.ok) return;
        const responseData = await response.json();

        if (responseData.error) console.log("ERROR");
        else return responseData.fileName;
    }
    catch(err) {console.log(err);}
}

export { AppendStorage, WriteStorage, ReadStorage, UpdateStorage, DeleteStorage, GetDocument, PostWebService, GetWebService, DeleteWebService, FileUpload };