
const { withOracleDB } = require('../utils/oracleDB');

class SampleService {
    constructor(repository) {
        this.repository = repository;
    }

    async testOracleConnection() {
        return await withOracleDB(async (connection) => {
            return true;
        }).catch(() => {
            return false;
        });
    }

    async fetchDemotableFromDb() {
        return await withOracleDB(async (connection) => {
            return await this.repository.findAll(connection);
        }).catch(() => {
            return [];
        });
    }

    async initiateDemotable() {
        return await withOracleDB(async (connection) => {
            try {
                await this.repository.dropTable(connection);
            } catch (err) {
                console.log('Table might not exist, proceeding to create...');
            }

            await this.repository.createTable(connection);
            return true;
        }).catch(() => {
            return false;
        });
    }

    async insertDemotable(id, name) {
        return await withOracleDB(async (connection) => {
            const rowsAffected = await this.repository.insert(
                connection, id, name
            );

            return rowsAffected && rowsAffected > 0;
        }).catch(() => {
            return false;
        });
    }

    async updateNameDemotable(oldName, newName) {
        return await withOracleDB(async (connection) => {
            const rowsAffected = await this.repository.updateName(
                connection, oldName, newName
            );

            return rowsAffected && rowsAffected > 0;
        }).catch(() => {
            return false;
        });
    }

    async countDemotable() {
        return await withOracleDB(async (connection) => {
            return await this.repository.count(connection);
        }).catch(() => {
            return -1;
        });
    }

    // Example of transaction rollback
    async insertBatch(records) {
        return await withOracleDB(async (connection) => {
            try {
                for (const { id, name } of records) {
                    const rowsAffected = await this.repository.insert(
                        connection,
                        id,
                        name,
                        false
                    );

                    if (rowsAffected !== 1) {
                        throw new Error("Insert failed");
                    }
                }
                await connection.commit();
                return true;
            } catch (err) {
                await connection.rollback();
                return false;
            }
        }).catch(() => {
            return false;
        });
    }
}

module.exports = SampleService;
