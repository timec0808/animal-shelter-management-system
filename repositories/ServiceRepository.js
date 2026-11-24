const oracledb = require('oracledb');

class ServiceRepository {

    async findExistingNames(connection, services) {
        const bindNames = services.map((_, index) => `service${index}`);
        const binds = Object.fromEntries(
            bindNames.map((name, index) => [name, services[index]])
        );
        const placeholders = bindNames.map(name => `:${name}`).join(', ');
        const result = await connection.execute(
            `SELECT name AS "name" FROM Service WHERE name IN (${placeholders})`,
            binds,
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows.map(row => row.name);
    }

}

module.exports = ServiceRepository;
