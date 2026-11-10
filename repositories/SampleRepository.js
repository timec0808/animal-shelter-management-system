class SampleRepository {
    async findAll(connection) {
        const result = await connection.execute(
            'SELECT * FROM DEMOTABLE'
        );

        return result.rows;
    }

    async createTable(connection) {
        await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
    }

    async dropTable(connection) {
        await connection.execute(
            'DROP TABLE DEMOTABLE'
        );
    }

    async insert(connection, id, name, autoCommit = true) {
        const result = await connection.execute(
            'INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)',
            [id, name],
            { autoCommit }
        );

        return result.rowsAffected;
    }

    async updateName(connection, oldName, newName) {
        const result = await connection.execute(
            'UPDATE DEMOTABLE SET name=:newName where name=:oldName',
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected;
    }

    async count(connection) {
        const result = await connection.execute(
            'SELECT COUNT(*) FROM DEMOTABLE'
        );

        return result.rows[0][0];
    }
}

module.exports = SampleRepository;
