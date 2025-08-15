import {MongoClient} from 'mongodb'

// TODO: Replace with your actual connection URI
const uri = 'mongodb+srv://sarfrazsyed570:IxE2X1Q807GcxFJ6@cluster0.plpi1yz.mongodb.net/Grocery_db?retryWrites=true&w=majority&appName=Cluster0';

const client = new MongoClient(uri);

async function deleteAllShopItems() {
  try {
    await client.connect();

    const database = client.db('Grocery_db');
    const collection = database.collection('shopitems');

    const result = await collection.deleteMany({});

    console.log(`${result.deletedCount} documents deleted from shopitems.`);
  } catch (err) {
    console.error('Error deleting documents:', err);
  } finally {
    await client.close();
  }
}

deleteAllShopItems();