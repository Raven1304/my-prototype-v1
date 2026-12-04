// 模拟数据
const MockData = {
    // ===== 公司类型选项 =====
    companyTypes: ['省公司', '项目公司', '外部建设期EPC', '委外运维单位', '业主方'],

    // ===== 公司层级选项 =====
    companyLevels: ['集团总部', '省级公司', '市级公司', '项目公司', '班组'],

    // ===== 数据权限选项（公司层级：只按组织层级划分，不含"本部门/本人"）=====
    companyDataScopes: ['全部数据', '本公司及下级', '本公司'],

    // ===== 数据权限选项（角色层级：可细化到部门与个人）=====
    roleDataScopes: ['全部数据', '本公司及下级', '本公司', '本部门', '本人'],

    // ===== 功能权限树（按应用划分）=====
    permissionTree: [
        {
            id: 'app-asset', name: '资产运营类', children: [
                {
                    id: 'app-asset-trace', name: '资产溯源平台', children: [
                        { id: 'p-asset-trace-view', name: '查看' },
                        { id: 'p-asset-trace-add', name: '新增' },
                        { id: 'p-asset-trace-edit', name: '编辑' },
                        { id: 'p-asset-trace-del', name: '删除' },
                        { id: 'p-asset-trace-export', name: '导出' },
                    ]
                },
                {
                    id: 'app-asset-central', name: '集中运营平台', children: [
                        { id: 'p-asset-central-view', name: '查看' },
                        { id: 'p-asset-central-control', name: '运营控制' },
                        { id: 'p-asset-central-report', name: '报表' },
                    ]
                },
            ]
        },
        {
            id: 'app-scene', name: '场景应用类', children: [
                {
                    id: 'app-scene-vpp', name: '虚拟电厂', children: [
                        { id: 'p-vpp-view', name: '查看' },
                        { id: 'p-vpp-dispatch', name: '调度' },
                        { id: 'p-vpp-config', name: '配置' },
                    ]
                },
                {
                    id: 'app-scene-trade', name: '电力交易', children: [
                        { id: 'p-trade-view', name: '查看' },
                        { id: 'p-trade-declare', name: '申报' },
                        { id: 'p-trade-settle', name: '结算' },
                    ]
                },
                {
                    id: 'app-scene-carbon', name: '零碳园区', children: [
                        { id: 'p-carbon-view', name: '查看' },
                        { id: 'p-carbon-monitor', name: '监测分析' },
                        { id: 'p-carbon-report', name: '碳报告' },
                    ]
                },
            ]
        },
        {
            id: 'app-platform', name: '平台管理类', children: [
                {
                    id: 'app-platform-data', name: '数据管理平台', children: [
                        { id: 'p-data-view', name: '查看' },
                        { id: 'p-data-sync', name: '数据同步' },
                        { id: 'p-data-quality', name: '质量校验' },
                    ]
                },
                {
                    id: 'app-platform-system', name: '系统管理平台', children: [
                        { id: 'p-sys-company', name: '公司管理' },
                        { id: 'p-sys-dept', name: '部门管理' },
                        { id: 'p-sys-user', name: '用户管理' },
                        { id: 'p-sys-role', name: '角色管理' },
                        { id: 'p-sys-app', name: '应用管理' },
                        { id: 'p-sys-log', name: '日志管理' },
                        { id: 'p-sys-menu', name: '菜单管理' },
                        { id: 'p-sys-dict', name: '字典管理' },
                        { id: 'p-sys-faq', name: '常见问题管理' },
                        { id: 'p-sys-msg', name: '消息中心管理' },
                    ]
                },
            ]
        },
    ],

    // ===== 公司管理 =====
    companies: [
        {
            id: 1, name: 'XX集团总部', code: 'COMP-001', creditCode: '91110000MA01XXXXXX',
            level: '集团总部', types: ['省公司'], legalPerson: '王建国',
            bank: '中国工商银行北京分行', bankAccount: '0200 0012 0900 1234 5678',
            contact: '王经理', phone: '138-0000-0001',
            dataScope: '全部数据',
            perms: ['app-asset', 'app-scene', 'app-platform'],
            status: '启用', createTime: '2024-01-15 10:30:25'
        },
        {
            id: 2, name: 'XX省新能源公司', code: 'COMP-002', creditCode: '91320000MA02XXXXXX',
            level: '省级公司', types: ['省公司', '项目公司'], legalPerson: '李国强',
            bank: '中国建设银行上海分行', bankAccount: '3100 0012 0900 2345 6789',
            contact: '李主任', phone: '138-0000-0002',
            dataScope: '本公司及下级',
            perms: ['app-asset', 'app-scene'],
            status: '启用', createTime: '2024-02-20 14:22:18'
        },
        {
            id: 3, name: 'XX光伏发电项目公司', code: 'COMP-003', creditCode: '91330000MA03XXXXXX',
            level: '项目公司', types: ['项目公司'], legalPerson: '张文远',
            bank: '中国农业银行杭州分行', bankAccount: '3300 0012 0900 3456 7890',
            contact: '张工', phone: '138-0000-0003',
            dataScope: '本公司',
            perms: ['app-asset'],
            status: '启用', createTime: '2024-03-10 09:15:42'
        },
        {
            id: 4, name: 'XX风电项目公司', code: 'COMP-004', creditCode: '91340000MA04XXXXXX',
            level: '项目公司', types: ['项目公司'], legalPerson: '赵海峰',
            bank: '中国银行合肥分行', bankAccount: '3400 0012 0900 4567 8901',
            contact: '赵工', phone: '138-0000-0004',
            dataScope: '本公司',
            perms: ['app-asset', 'app-scene'],
            status: '启用', createTime: '2024-03-25 11:08:33'
        },
        {
            id: 5, name: 'XX建设集团（EPC总承包）', code: 'COMP-005', creditCode: '91350000MA05XXXXXX',
            level: '市级公司', types: ['外部建设期EPC'], legalPerson: '孙立群',
            bank: '中国交通银行福州分行', bankAccount: '3500 0012 0900 5678 9012',
            contact: '孙总', phone: '138-0000-0005',
            dataScope: '本公司',
            perms: ['app-asset'],
            status: '启用', createTime: '2024-04-08 16:45:21'
        },
        {
            id: 6, name: 'XX电力运维公司', code: 'COMP-006', creditCode: '91360000MA06XXXXXX',
            level: '市级公司', types: ['委外运维单位'], legalPerson: '周建平',
            bank: '中国邮政储蓄银行南昌分行', bankAccount: '3600 0012 0900 6789 0123',
            contact: '周主管', phone: '138-0000-0006',
            dataScope: '本公司',
            perms: ['app-asset', 'app-scene'],
            status: '启用', createTime: '2024-04-22 13:18:55'
        },
        {
            id: 7, name: 'XX物业管理有限公司', code: 'COMP-007', creditCode: '91370000MA07XXXXXX',
            level: '市级公司', types: ['委外运维单位'], legalPerson: '吴国华',
            bank: '招商银行济南分行', bankAccount: '3700 0012 0900 7890 1234',
            contact: '吴经理', phone: '138-0000-0007',
            dataScope: '本公司',
            perms: ['app-scene'],
            status: '启用', createTime: '2024-05-15 10:25:46'
        },
        {
            id: 8, name: 'XX业主委员会', code: 'COMP-008', creditCode: '91380000MA08XXXXXX',
            level: '市级公司', types: ['业主方'], legalPerson: '郑志远',
            bank: '中国民生银行南京分行', bankAccount: '3800 0012 0900 8901 2345',
            contact: '郑主任', phone: '138-0000-0008',
            dataScope: '本公司',
            perms: ['app-scene'],
            status: '启用', createTime: '2024-06-01 09:30:12'
        },
        {
            id: 9, name: 'XX省运维分公司', code: 'COMP-009', creditCode: '91390000MA09XXXXXX',
            level: '省级公司', types: ['省公司', '委外运维单位'], legalPerson: '冯建华',
            bank: '中信银行武汉分行', bankAccount: '3900 0012 0900 9012 3456',
            contact: '冯总', phone: '138-0000-0009',
            dataScope: '本公司及下级',
            perms: ['app-asset', 'app-scene', 'app-platform'],
            status: '禁用', createTime: '2024-06-18 15:42:08'
        },
        {
            id: 10, name: 'XX储能科技公司', code: 'COMP-010', creditCode: '91400000MA10XXXXXX',
            level: '项目公司', types: ['项目公司'], legalPerson: '陈立新',
            bank: '中国光大银行长沙分行', bankAccount: '4000 0012 0900 0123 4567',
            contact: '陈经理', phone: '138-0000-0010',
            dataScope: '本公司',
            perms: ['app-asset', 'app-scene'],
            status: '启用', createTime: '2024-07-05 11:55:30'
        },
        {
            id: 11, name: 'XX综合能源服务公司', code: 'COMP-011', creditCode: '91410000MA11XXXXXX',
            level: '省级公司', types: ['省公司', '项目公司'], legalPerson: '褚国栋',
            bank: '兴业银行郑州分行', bankAccount: '4100 0012 0900 1234 5670',
            contact: '褚主管', phone: '138-0000-0011',
            dataScope: '本公司及下级',
            perms: ['app-asset', 'app-scene', 'app-platform'],
            status: '启用', createTime: '2024-07-20 14:08:17'
        },
        {
            id: 12, name: 'XX检修工程公司', code: 'COMP-012', creditCode: '91420000MA12XXXXXX',
            level: '市级公司', types: ['外部建设期EPC', '委外运维单位'], legalPerson: '卫国强',
            bank: '平安银行武汉分行', bankAccount: '4200 0012 0900 2345 6780',
            contact: '卫经理', phone: '138-0000-0012',
            dataScope: '本公司',
            perms: ['app-asset'],
            status: '启用', createTime: '2024-08-12 16:32:44'
        },
    ],

    // ===== 部门树 =====
    departmentTree: [
        {
            id: 1, name: 'XX集团总部', icon: 'fa-building', children: [
                { id: 11, name: '总经理办公室', icon: 'fa-briefcase' },
                {
                    id: 12, name: '技术研发部', icon: 'fa-flask', children: [
                        { id: 121, name: '前端研发组', icon: 'fa-code' },
                        { id: 122, name: '后端研发组', icon: 'fa-server' },
                        { id: 123, name: '测试组', icon: 'fa-bug' },
                    ]
                },
                { id: 13, name: '运营管理部', icon: 'fa-cogs', children: [
                    { id: 131, name: '生产运营组', icon: 'fa-cog' },
                    { id: 132, name: '运维组', icon: 'fa-wrench' },
                ]},
                { id: 14, name: '财务管理部', icon: 'fa-money' },
                { id: 15, name: '人力资源部', icon: 'fa-users' },
                { id: 16, name: '安全管理部', icon: 'fa-shield' },
            ]
        }
    ],

    // ===== 部门成员 =====
    deptMembers: [
        { id: 1, name: '张三', username: 'zhangsan', post: '部门经理', phone: '138****0002' },
        { id: 2, name: '李四', username: 'lisi', post: '高级工程师', phone: '138****0003' },
        { id: 3, name: '王五', username: 'wangwu', post: '工程师', phone: '138****0004' },
    ],

    // ===== 用户管理 =====
    users: [
        { id: 1, username: 'admin', name: '系统管理员', company: 'XX集团总部', dept: '总经理办公室', post: '总经理', roles: ['超级管理员'], phone: '138****0001', email: 'admin@example.com', status: '启用' },
        { id: 2, username: 'zhangsan', name: '张三', company: 'XX集团总部', dept: '技术研发部', post: '部门经理', roles: ['系统管理员', '部门管理员'], phone: '138****0002', email: 'zhangsan@example.com', status: '启用' },
        { id: 3, username: 'lisi', name: '李四', company: 'XX集团总部', dept: '前端研发组', post: '高级工程师', roles: ['普通用户'], phone: '138****0003', email: 'lisi@example.com', status: '启用' },
        { id: 4, username: 'wangwu', name: '王五', company: 'XX省新能源公司', dept: '技术研发部', post: '工程师', roles: ['普通用户'], phone: '138****0004', email: 'wangwu@example.com', status: '启用' },
        { id: 5, username: 'zhaoliu', name: '赵六', company: 'XX光伏发电项目公司', dept: '运营管理部', post: '运维工程师', roles: ['运维人员'], phone: '138****0005', email: 'zhaoliu@example.com', status: '启用' },
        { id: 6, username: 'sunqi', name: '孙七', company: 'XX建设集团（EPC总承包）', dept: '工程部', post: '项目经理', roles: ['EPC用户'], phone: '138****0006', email: 'sunqi@example.com', status: '启用' },
        { id: 7, username: 'zhouba', name: '周八', company: 'XX电力运维公司', dept: '运维部', post: '运维主管', roles: ['运维人员'], phone: '138****0007', email: 'zhouba@example.com', status: '停用' },
        { id: 8, username: 'wujiu', name: '吴九', company: 'XX物业管理有限公司', dept: '物业部', post: '物业经理', roles: ['委外用户'], phone: '138****0008', email: 'wujiu@example.com', status: '启用' },
        { id: 9, username: 'zhengshi', name: '郑十', company: 'XX业主委员会', dept: '业主代表', post: '业主代表', roles: ['业主用户'], phone: '138****0009', email: 'zhengshi@example.com', status: '启用' },
        { id: 10, username: 'fengshiyi', name: '冯十一', company: 'XX省运维分公司', dept: '运维部', post: '运维经理', roles: ['运维人员'], phone: '138****0010', email: 'fengshiyi@example.com', status: '启用' },
    ],

    // ===== 角色管理 =====
    roles: [
        { id: 1, name: '超级管理员', code: 'super_admin', type: '系统角色', dataScope: '全部数据', userCount: 1, status: '启用', createTime: '2024-01-01', remark: '系统最高权限' },
        { id: 2, name: '系统管理员', code: 'sys_admin', type: '系统角色', dataScope: '本公司及下级', userCount: 3, status: '启用', createTime: '2024-01-15', remark: '系统管理权限' },
        { id: 3, name: '部门管理员', code: 'dept_admin', type: '业务角色', dataScope: '本部门', userCount: 8, status: '启用', createTime: '2024-02-01', remark: '部门级管理' },
        { id: 4, name: '普通用户', code: 'common_user', type: '业务角色', dataScope: '本人', userCount: 25, status: '启用', createTime: '2024-02-15', remark: '普通业务用户' },
        { id: 5, name: '运维人员', code: 'ops_user', type: '业务角色', dataScope: '本公司', userCount: 12, status: '启用', createTime: '2024-03-01', remark: '运维业务人员' },
        { id: 6, name: 'EPC用户', code: 'epc_user', type: '业务角色', dataScope: '本公司', userCount: 6, status: '启用', createTime: '2024-03-20', remark: 'EPC承包商用户' },
        { id: 7, name: '委外用户', code: 'outsource_user', type: '业务角色', dataScope: '本公司', userCount: 4, status: '启用', createTime: '2024-04-10', remark: '委外单位用户' },
        { id: 8, name: '业主用户', code: 'owner_user', type: '业务角色', dataScope: '本公司', userCount: 3, status: '启用', createTime: '2024-05-01', remark: '业主方用户' },
        { id: 9, name: '审计员', code: 'auditor', type: '系统角色', dataScope: '全部数据', userCount: 2, status: '禁用', createTime: '2024-05-15', remark: '只读审计' },
    ],

    // ===== 应用管理（按分类）=====
    appCategories: [
        {
            key: 'asset', name: '资产运营类', icon: 'fa-cubes', desc: '资产全生命周期管理与集中运营',
            apps: [
                { id: 1, name: '资产溯源平台', code: 'asset_trace', icon: 'fa-cube', url: 'https://asset-trace.example.com', status: true, desc: '设备资产全生命周期追溯' },
                { id: 2, name: '集中运营平台', code: 'central_ops', icon: 'fa-sitemap', url: 'https://central-ops.example.com', status: true, desc: '多项目集中监控与运营' },
            ]
        },
        {
            key: 'scene', name: '场景应用类', icon: 'fa-bolt', desc: '面向业务场景的专项应用',
            apps: [
                { id: 3, name: '虚拟电厂', code: 'vpp', icon: 'fa-bolt', url: 'https://vpp.example.com', status: true, desc: '分布式资源聚合与调度' },
                { id: 4, name: '电力交易', code: 'power_trade', icon: 'fa-exchange', url: 'https://trade.example.com', status: true, desc: '电力市场交易申报与结算' },
                { id: 5, name: '零碳园区', code: 'zero_carbon', icon: 'fa-leaf', url: 'https://carbon.example.com', status: true, desc: '园区碳排放监测与管理' },
            ]
        },
        {
            key: 'platform', name: '平台管理类', icon: 'fa-cog', desc: '支撑平台运行的基础管理系统',
            apps: [
                { id: 6, name: '数据管理平台', code: 'data_mgmt', icon: 'fa-database', url: 'https://data.example.com', status: true, desc: '数据资产治理与共享' },
                { id: 7, name: '系统管理平台', code: 'system_mgmt', icon: 'fa-cog', url: 'https://system.example.com', status: true, desc: '用户权限与系统配置中心' },
            ]
        },
    ],

    // ===== 登录日志 =====
    loginLogs: [
        { id: 'LOG20240923001', username: 'admin', location: '北京市', ip: '192.168.1.100', browser: 'Chrome 128', os: 'Windows 11', status: '成功', time: '2024-09-23 14:32:15' },
        { id: 'LOG20240923002', username: 'zhangsan', location: '上海市', ip: '192.168.1.101', browser: 'Edge 128', os: 'Windows 11', status: '成功', time: '2024-09-23 14:18:42' },
        { id: 'LOG20240923003', username: 'lisi', location: '广州市', ip: '192.168.1.102', browser: 'Chrome 127', os: 'macOS 14', status: '成功', time: '2024-09-23 13:55:08' },
        { id: 'LOG20240923004', username: 'wangwu', location: '深圳市', ip: '192.168.1.103', browser: 'Safari 17', os: 'macOS 14', status: '成功', time: '2024-09-23 13:42:21' },
        { id: 'LOG20240923005', username: 'test', location: '未知', ip: '192.168.1.200', browser: 'Unknown', os: 'Linux', status: '失败', time: '2024-09-23 12:15:33' },
        { id: 'LOG20240923006', username: 'zhaoliu', location: '杭州市', ip: '192.168.1.104', browser: 'Chrome 128', os: 'Windows 10', status: '成功', time: '2024-09-23 11:48:56' },
        { id: 'LOG20240923007', username: 'sunqi', location: '南京市', ip: '192.168.1.105', browser: 'Firefox 130', os: 'Windows 11', status: '成功', time: '2024-09-23 10:22:14' },
        { id: 'LOG20240923008', username: 'admin', location: '北京市', ip: '192.168.1.100', browser: 'Chrome 128', os: 'Windows 11', status: '成功', time: '2024-09-23 09:08:39' },
    ],

    // ===== 操作日志 =====
    operationLogs: [
        { id: 'OP20240923001', username: 'admin', module: '用户管理', action: '新增用户', ip: '192.168.1.100', status: '成功', time: '2024-09-23 14:35:18' },
        { id: 'OP20240923002', username: 'zhangsan', module: '角色管理', action: '分配权限', ip: '192.168.1.101', status: '成功', time: '2024-09-23 14:20:42' },
        { id: 'OP20240923003', username: 'admin', module: '公司管理', action: '修改公司信息', ip: '192.168.1.100', status: '成功', time: '2024-09-23 13:58:11' },
        { id: 'OP20240923004', username: 'lisi', module: '部门管理', action: '添加部门成员', ip: '192.168.1.102', status: '成功', time: '2024-09-23 13:45:23' },
        { id: 'OP20240923005', username: 'wangwu', module: '应用管理', action: '关闭应用', ip: '192.168.1.103', status: '失败', time: '2024-09-23 12:18:55' },
        { id: 'OP20240923006', username: 'admin', module: '菜单管理', action: '新增菜单', ip: '192.168.1.100', status: '成功', time: '2024-09-23 11:52:30' },
    ],

    // ===== 菜单管理 =====
    menus: [
        { id: 1, name: '系统管理', icon: 'fa-cog', sort: 1, perms: 'system', path: 'system', type: '目录', status: '启用', createTime: '2024-01-01' },
        { id: 11, name: '公司管理', icon: 'fa-building', sort: 1, perms: 'system:company:list', path: 'system/company', type: '菜单', status: '启用', createTime: '2024-01-02', parent: 1 },
        { id: 111, name: '公司查询', icon: '', sort: 1, perms: 'system:company:query', path: '', type: '按钮', status: '启用', createTime: '2024-01-03', parent: 11 },
        { id: 112, name: '公司新增', icon: '', sort: 2, perms: 'system:company:add', path: '', type: '按钮', status: '启用', createTime: '2024-01-03', parent: 11 },
        { id: 113, name: '公司修改', icon: '', sort: 3, perms: 'system:company:edit', path: '', type: '按钮', status: '启用', createTime: '2024-01-03', parent: 11 },
        { id: 114, name: '公司删除', icon: '', sort: 4, perms: 'system:company:delete', path: '', type: '按钮', status: '启用', createTime: '2024-01-03', parent: 11 },
        { id: 12, name: '部门管理', icon: 'fa-sitemap', sort: 2, perms: 'system:dept:list', path: 'system/dept', type: '菜单', status: '启用', createTime: '2024-01-02', parent: 1 },
        { id: 13, name: '用户管理', icon: 'fa-user', sort: 3, perms: 'system:user:list', path: 'system/user', type: '菜单', status: '启用', createTime: '2024-01-02', parent: 1 },
        { id: 14, name: '角色管理', icon: 'fa-users', sort: 4, perms: 'system:role:list', path: 'system/role', type: '菜单', status: '启用', createTime: '2024-01-02', parent: 1 },
        { id: 15, name: '菜单管理', icon: 'fa-list', sort: 5, perms: 'system:menu:list', path: 'system/menu', type: '菜单', status: '启用', createTime: '2024-01-02', parent: 1 },
        { id: 2, name: '运维管理', icon: 'fa-wrench', sort: 2, perms: 'ops', path: 'ops', type: '目录', status: '启用', createTime: '2024-02-01' },
        { id: 21, name: '设备台账', icon: 'fa-server', sort: 1, perms: 'ops:device:list', path: 'ops/device', type: '菜单', status: '启用', createTime: '2024-02-02', parent: 2 },
        { id: 22, name: '巡检管理', icon: 'fa-check-circle', sort: 2, perms: 'ops:inspect:list', path: 'ops/inspect', type: '菜单', status: '启用', createTime: '2024-02-02', parent: 2 },
        { id: 23, name: '工单管理', icon: 'fa-clipboard', sort: 3, perms: 'ops:workorder:list', path: 'ops/workorder', type: '菜单', status: '启用', createTime: '2024-02-02', parent: 2 },
    ],

    // ===== 字典类型 =====
    dictTypes: [
        { id: 1, name: '用户性别', code: 'sys_user_sex', count: 3 },
        { id: 2, name: '菜单状态', code: 'sys_show_hide', count: 2 },
        { id: 3, name: '系统开关', code: 'sys_normal_disable', count: 2 },
        { id: 4, name: '系统是否', code: 'sys_yes_no', count: 2 },
        { id: 5, name: '操作类型', code: 'sys_oper_type', count: 5 },
        { id: 6, name: '公司类型', code: 'company_type', count: 5 },
        { id: 7, name: '数据权限', code: 'sys_data_scope', count: 5 },
        { id: 8, name: '消息类型', code: 'msg_type', count: 3 },
        { id: 9, name: '发送渠道', code: 'send_channel', count: 4 },
    ],

    // ===== FAQ 列表 =====
    faqs: [
        { id: 1, app: '资产溯源平台', category: '账号问题', question: '忘记登录密码怎么办？', answer: '请联系系统管理员重置密码，或在登录页面点击"忘记密码"通过预留手机号接收验证码进行密码重置。如遇紧急情况，可通过管理员后台的【用户管理】→【密码重置】功能一键重置。', views: 1284, helpful: 0.95, time: '2024-08-15' },
        { id: 2, app: '资产溯源平台', category: '功能使用', question: '如何创建工单并分配给指定人员？', answer: '在工单管理模块点击"新建工单"，填写工单标题、内容、紧急程度等信息，在"处理人"字段选择指派人员（支持多选），点击提交即可。工单创建后会自动通知处理人。', views: 856, helpful: 0.92, time: '2024-08-20' },
        { id: 3, app: '集中运营平台', category: '功能使用', question: '项目立项流程是怎样的？', answer: '项目立项流程包含：1. 项目基本信息录入；2. 上传项目可行性报告；3. 选择审批人（部门负责人→分管领导→总经理）；4. 提交审批。审批通过后项目自动进入项目库。', views: 642, helpful: 0.88, time: '2024-09-01' },
        { id: 4, app: '数据管理平台', category: '系统问题', question: '数据看板加载缓慢如何处理？', answer: '建议：1. 检查网络连接是否稳定；2. 清除浏览器缓存或更换浏览器（推荐 Chrome 110+）；3. 选择合适的时间范围，避免查询过大数据量；4. 如问题持续请联系系统管理员。', views: 423, helpful: 0.85, time: '2024-09-05' },
        { id: 5, app: '虚拟电厂', category: '功能使用', question: '如何在外网访问系统？', answer: '需要在公司VPN环境下访问。请先连接公司VPN（VPN地址：vpn.example.com），连接成功后即可正常访问。如未开通VPN权限，请联系IT部门申请。', views: 1089, helpful: 0.94, time: '2024-09-10' },
        { id: 6, app: '资产溯源平台', category: '系统问题', question: '工单状态长时间未更新怎么办？', answer: '工单状态由处理人手动更新，如工单超过48小时未更新，系统会自动发送提醒通知。如需紧急处理，可在工单详情页点击"催办"按钮，系统将向处理人发送催办提醒。', views: 356, helpful: 0.82, time: '2024-09-15' },
    ],

    // ===== 消息模板 =====
    messages: [
        { id: 1, name: '账号激活通知', code: 'MSG_ACCOUNT_ACTIVE', app: '系统管理平台', type: '通知类', channel: '站内信、短信', useCount: 128, status: '启用', createTime: '2024-01-15' },
        { id: 2, name: '密码重置通知', code: 'MSG_PWD_RESET', app: '系统管理平台', type: '通知类', channel: '站内信、邮件', useCount: 86, status: '启用', createTime: '2024-02-01' },
        { id: 3, name: '工单分配通知', code: 'MSG_WORKORDER_ASSIGN', app: '资产溯源平台', type: '业务通知', channel: '站内信、APP推送', useCount: 1523, status: '启用', createTime: '2024-02-15' },
        { id: 4, name: '工单超时提醒', code: 'MSG_WORKORDER_TIMEOUT', app: '资产溯源平台', type: '业务通知', channel: '站内信、APP推送、短信', useCount: 642, status: '启用', createTime: '2024-03-01' },
        { id: 5, name: '审批结果通知', code: 'MSG_APPROVAL_RESULT', app: '集中运营平台', type: '业务通知', channel: '站内信、邮件', useCount: 428, status: '启用', createTime: '2024-03-20' },
        { id: 6, name: '系统维护公告', code: 'MSG_SYSTEM_MAINTENANCE', app: '系统管理平台', type: '公告类', channel: '站内信、邮件、短信', useCount: 25, status: '启用', createTime: '2024-04-10' },
        { id: 7, name: '项目进度预警', code: 'MSG_PROJECT_WARNING', app: '集中运营平台', type: '预警类', channel: '站内信、短信、APP推送', useCount: 86, status: '启用', createTime: '2024-05-15' },
        { id: 8, name: '设备异常报警', code: 'MSG_DEVICE_ALARM', app: '零碳园区', type: '预警类', channel: '站内信、APP推送', useCount: 2156, status: '启用', createTime: '2024-06-01' },
    ],
};