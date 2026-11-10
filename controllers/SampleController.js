class SampleController {
    constructor(service) {
        this.service = service;
    }

    async checkDbConnection(req, res) {
        const connected = await this.service.testOracleConnection();

        if (connected) {
            res.send('connected');
        } else {
            res.send('unable to connect');
        }
    }

    async getDemotable(req, res) {
        const tableContent = await this.service.fetchDemotableFromDb();
        res.json({ data: tableContent });
    }

    async initiateDemotable(req, res) {
        const success = await this.service.initiateDemotable();

        if (success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    }

    async insertDemotable(req, res) {
        const { id, name } = req.body;
        const success = await this.service.insertDemotable(id, name);

        if (success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    }

    async updateNameDemotable(req, res) {
        const { oldName, newName } = req.body;
        const success = await this.service.updateNameDemotable(
            oldName, newName
        );

        if (success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    }

    async countDemotable(req, res) {
        const count = await this.service.countDemotable();

        if (count >= 0) {
            res.json({ success: true, count });
        } else {
            res.status(500).json({
                success: false,
                count
            });
        }
    }
}

module.exports = SampleController;
