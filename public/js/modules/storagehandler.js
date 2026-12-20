/**GET: `/M01087633/${document}/${queryString}?${id}=${idValue}` */
async function GetDocument(document, idValue, id, queryString = "q")
{
    try{
        const response = await fetch(`/M01087633/${document}/q?${id}=${idValue}`);
        if (!response.ok) return;

        const responseData = await response.json();
        return await responseData;
    }
    catch(err) {console.log(err);}
}

/** Gets web service /M01087633/path and returns the response.key */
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

/**
 * Posts a web service /M01087633/path with body value
 * @param {string} path 
 * @param {any} value 
 * @param {string} key 
 * @returns response.key
 */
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

/**
 * Deletes a web service /M01087633/path with body value
 * @param {string} path 
 * @param {any} value 
 * @param {string} key 
 * @returns response.key
 */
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

/**
 * Post: /M01087633/upload with body file 
 * @param {File} file 
 * @returns 
 */
async function FileUpload(file)
{
    try{
        if (file === undefined) return "";

        const fileData = new FormData();
        fileData.append("fileUpload", file);

        const response = await fetch(`/M01087633/upload`, {
            method: "POST",
            body: fileData
        });

        if (!response.ok) return;
        const responseData = await response.json();

        if (responseData.error) console.log("ERROR");
        else return responseData.fileName;
    }
    catch(err) {console.log(err);}
}

export { GetDocument, PostWebService, GetWebService, DeleteWebService, FileUpload };