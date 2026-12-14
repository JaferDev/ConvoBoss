import {MongoClient, ServerApiVersion} from 'mongodb';

class Database
{
    #client;
    #database;

    constructor(username, password, database)
    {
        this.username = username;
        this.password = password;

        this.#SetupClient();
        this.#database = this.#client.db(database)
    }

    /**
     * 
     * @param {string} collection - Name of collection to read 
     * @param {object} query - Selection to read
     * @param {object} options - Sorting options
     */
    async Find(collectionName, query = {}, options = {})
    {
        try
        {
            await this.#client.connect();
            const collection = this.#database.collection(collectionName);
            const results = await collection.find(query, options).toArray();
            await this.#client.close();

            return await results;
        }
        catch(err) {console.log("Error", err);}
    }

    async InsertOne(collectionName, record)
    {
        try{
            await this.#client.connect();
            const collection = this.#database.collection(collectionName);
            const result = await collection.insertOne(record);
            console.log(result);

            await this.#client.close();
        }
        catch(err) {console.log("Error", err);}
    }

    async InsertMany(collectionName, records)
    {
        const collection = this.#database.collection(collectionName);
        const result = await collection.insertMany(records);
        console.log(result);

        await this.#client.close();
    }

    /**
     * 
     * @param {string} collectionName - Name of collection to update
     * @param {object} query - Query to find specific document in collection (e.g.: username: j4hussain)
     * @param {object} record - New record to replace with
     */
    async Replace(collectionName, query, record)
    {
        const collection = this.#database.collection(collectionName);
        
        try
        {
            const result = await collection.replaceOne(query, record);
            console.log(result);
        }

        catch(err) {console.log(`Failed ${err}`);}

        await this.#client.close();
    }

    /**
     * 
     * @param {string} collectionName - Name of collection to update 
     * @param {object} searchQuery - Query to search for specific record (e.g.: username: j4hussain)
     * @param {string} changeQuery - String query to change value of specific key (e.g.: $set: {email: "jafer@x.com"})
     */
    async Update(collectionName, searchQuery, changeQuery)
    {
        changeQuery = JSON.parse(changeQuery);
        const collection = this.#database.collection(collectionName);
        const result = await collection.updateOne(searchQuery, changeQuery);
        console.log(result);
        await this.#client.close();
    }

    async DeleteOne(collectionName, searchQuery)
    {
        const collection = this.#database.collection(collectionName);
        await collection.deleteOne(searchQuery);
        await this.#client.close();
    }

    #CreateConnectionURI()
    {
        const encodedUsername = encodeURIComponent(this.username);
        const encodedPassword = encodeURIComponent(this.password);
        return `mongodb+srv://${encodedUsername}:${encodedPassword}@cluster0.n1kh5mg.mongodb.net/`;
    }

    #SetupClient()
    {
        this.#client = new MongoClient(this.#CreateConnectionURI(), {
            serverApi: {
                version: ServerApiVersion.v1,
                strict: false,
                deprecationErrors: true
            }
        });
    }
}

export { Database };