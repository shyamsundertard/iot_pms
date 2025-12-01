// app/api/items/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
});

const ddbDocClient = DynamoDBDocumentClient.from(client);

export async function GET(req: NextRequest) {
  try {
    const tableName = process.env.DYNAMODB_TABLE!;
    const command = new ScanCommand({ TableName: tableName });
    const data = await ddbDocClient.send(command);

    return NextResponse.json({ items: data.Items });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
