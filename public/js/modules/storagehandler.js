/**GET: `/M01087633/${document}/${queryString}?${id}=${idValue}` */
async function GetDocument(document, idValue, id, queryString = "q")
{
    try{
        console.log(`/M01087633/${document}/${queryString}?${id}=${idValue}`);
        const response = await fetch(`/M01087633/${document}/q?${id}=${idValue}`);
        if (!response.ok) return;

        const responseData = await response.json();
        return await responseData;
    }
    catch(err) {console.log(err);}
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
        console.log("Delete response", response);
        if (!response.ok) return;
        const responseData = await response.json();
        return responseData[key];
    }
    catch(err) {console.log(err);}
}

async function PatchWebService(path, value, key)
{
    try{
        const response = await fetch(`/M01087633/${path}`, {
            method: "PATCH",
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

export { GetDocument, PostWebService, GetWebService, DeleteWebService, FileUpload, PatchWebService };