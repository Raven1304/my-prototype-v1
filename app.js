// 系统管理平台 - 主应用逻辑

(function () {
    'use strict';

    // ==================================================================
    // 通用工具
    // ==================================================================

    /** 轻提示 */
    function toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-circle',
            info: 'fa-info-circle',
        };
        const el = document.createElement('div');
        el.className = 'toast toast-' + type;
        el.innerHTML = `<i class="fa ${iconMap[type] || iconMap.info}"></i><span>${message}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.animation = 'toastOut 0.3s ease forwards';
            setTimeout(() => el.remove(), 300);
        }, 2200);
    }

    /** 打开模态框 */
    function openModal({ title, body, footer, size = '' }, onMount) {
        const overlay = document.getElementById('modal-overlay');
        const modal = document.getElementById('modal');
        document.getElementById('modal-title').innerHTML = title;
        document.getElementById('modal-body').innerHTML = body;
        document.getElementById('modal-footer').innerHTML = footer || '';
        modal.className = 'modal' + (size ? ' ' + size : '');
        overlay.classList.add('show');
        document.body.style.overflow = 'hidden';
        if (onMount) onMount();
    }

    /** 关闭模态框 */
    function closeModal() {
        document.getElementById('modal-overlay').classList.remove('show');
        document.body.style.overflow = '';
    }

    /** 确认框 */
    function showConfirm(title, message, onOk) {
        openModal({
            title: `<i class="fa fa-exclamation-triangle" style="color: var(--warning)"></i> ${title}`,
            body: `<div style="padding: 8px 0; font-size: 14px; color: var(--text-regular); line-height: 1.7;">${message}</div>`,
            footer: `
                <button class="btn btn-default" id="confirm-cancel">取消</button>
                <button class="btn btn-danger" id="confirm-ok">确定</button>
            `,
            size: 'modal-sm'
        }, () => {
            document.getElementById('confirm-cancel').onclick = closeModal;
            document.getElementById('confirm-ok').onclick = () => {
                closeModal();
                if (onOk) onOk();
            };
        });
    }

    /** 绑定 chip（复选框标签 / 单选标签）*/
    function bindChips(container) {
        container.querySelectorAll('.checkbox-chip, .radio-chip').forEach(chip => {
            chip.addEventListener('click', function (e) {
                e.preventDefault();
                const input = this.querySelector('input');
                if (this.classList.contains('radio-chip')) {
                    const group = this.closest('.radio-list') || this.parentElement;
                    group.querySelectorAll('.radio-chip').forEach(c => {
                        c.classList.remove('checked');
                        const i = c.querySelector('input');
                        if (i) i.checked = false;
                    });
                    this.classList.add('checked');
                    if (input) input.checked = true;
                } else {
                    if (input) input.checked = !input.checked;
                    this.classList.toggle('checked', input ? input.checked : !this.classList.contains('checked'));
                }
            });
        });
    }

    /** 获取 chip 组选中的值 */
    function getChipValues(container, selector) {
        return Array.from(container.querySelectorAll(selector + '.checked'))
            .map(c => c.dataset.value)
            .filter(Boolean);
    }

    /** 绑定权限树级联选择 */
    function bindPermTree(container) {
        const boxes = container.querySelectorAll('input[type="checkbox"]');

        function descendants(node) {
            const wrap = node.querySelector(':scope > .perm-children');
            if (!wrap) return [];
            return Array.from(wrap.querySelectorAll('input[type="checkbox"]'));
        }

        function updateAncestors(cb) {
            let wrap = cb.closest('.perm-children');
            while (wrap) {
                const parentNode = wrap.parentElement;
                const parentCb = parentNode.querySelector(':scope > .perm-node-label input[type="checkbox"]');
                if (parentCb) {
                    const direct = Array.from(wrap.children)
                        .map(n => n.querySelector(':scope > .perm-node-label input[type="checkbox"]'))
                        .filter(Boolean);
                    const checked = direct.filter(c => c.checked).length;
                    if (checked === 0) {
                        parentCb.checked = false;
                        parentCb.indeterminate = false;
                    } else if (checked === direct.length) {
                        parentCb.checked = true;
                        parentCb.indeterminate = false;
                    } else {
                        parentCb.checked = false;
                        parentCb.indeterminate = true;
                    }
                }
                wrap = parentNode.closest('.perm-children');
            }
        }

        boxes.forEach(cb => {
            cb.addEventListener('change', function () {
                const node = this.closest('.perm-node');
                descendants(node).forEach(c => {
                    c.checked = this.checked;
                    c.indeterminate = false;
                });
                updateAncestors(this);
            });
        });
    }

    /** 生成权限树 HTML */
    function buildPermTreeHtml(nodes, level = 0, checkedIds = []) {
        return nodes.map(node => {
            const checked = checkedIds.includes(node.id) ? 'checked' : '';
            const hasChildren = node.children && node.children.length;
            const iconHtml = level === 0
                ? `<i class="fa ${node.icon || 'fa-folder'}"></i>`
                : (level === 1 ? '<i class="fa fa-cube"></i>' : '');
            return `
                <div class="perm-node" data-id="${node.id}">
                    <label class="perm-node-label level-${level}">
                        <input type="checkbox" ${checked}>
                        ${iconHtml}
                        <span>${node.name}</span>
                    </label>
                    ${hasChildren ? `<div class="perm-children">${buildPermTreeHtml(node.children, level + 1, checkedIds)}</div>` : ''}
                </div>
            `;
        }).join('');
    }

    /** 获取权限树选中的 id */
    function getPermTreeChecked(container) {
        return Array.from(container.querySelectorAll('.perm-node'))
            .filter(n => {
                const cb = n.querySelector(':scope > .perm-node-label input[type="checkbox"]');
                return cb && cb.checked;
            })
            .map(n => n.dataset.id);
    }

    // ==================================================================
    // 页面切换
    // ==================================================================
    function switchPage(pageName) {
        document.querySelectorAll('.page-container').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));

        const targetPage = document.getElementById('page-' + pageName);
        if (targetPage) targetPage.classList.add('active');

        const targetMenu = document.querySelector(`.menu-item[data-page="${pageName}"]`);
        if (targetMenu) {
            targetMenu.classList.add('active');
            const text = targetMenu.querySelector('span').textContent;
            document.querySelector('.breadcrumb .current-page').textContent = text;
        }
        window.scrollTo(0, 0);
    }

    // ==================================================================
    // 公司管理
    // ==================================================================
    function renderCompanies() {
        const tbody = document.getElementById('company-tbody');
        if (!tbody) return;

        tbody.innerHTML = MockData.companies.map(c => {
            const colorMap = {
                '省公司': 'tag-blue',
                '项目公司': 'tag-green',
                '外部建设期EPC': 'tag-orange',
                '委外运维单位': 'tag-purple',
                '业主方': 'tag-pink',
            };
            const typeTags = c.types.map(t =>
                `<span class="tag ${colorMap[t] || 'tag-gray'}">${t}</span>`
            ).join('');

            const statusTag = c.status === '启用'
                ? '<span class="status-tag status-success">启用</span>'
                : '<span class="status-tag status-danger">禁用</span>';

            return `
                <tr>
                    <td><input type="checkbox" class="row-check" data-id="${c.id}"></td>
                    <td><strong>${c.name}</strong><br><span style="font-size:11px;color:var(--text-secondary)">${c.creditCode}</span></td>
                    <td>${c.code}</td>
                    <td>${typeTags}</td>
                    <td>${c.legalPerson}</td>
                    <td>${c.phone}</td>
                    <td>${statusTag}</td>
                    <td>${c.createTime}</td>
                    <td>
                        <a class="link" data-action="company-edit" data-id="${c.id}">编辑</a>
                        <a class="link" data-action="company-perm" data-id="${c.id}">权限</a>
                        <a class="link link-danger" data-action="company-del" data-id="${c.id}">删除</a>
                    </td>
                </tr>
            `;
        }).join('');
    }

    /** 公司表单（新增 / 编辑）*/
    function openCompanyForm(company) {
        const isEdit = !!company;
        const c = company || {
            name: '', creditCode: '', code: '', level: '省级公司',
            types: [], legalPerson: '', bank: '', bankAccount: '',
            contact: '', phone: '', dataScope: '本公司', perms: [], status: '启用'
        };

        // 公司类型多选 chips
        const typeChips = MockData.companyTypes.map(t => `
            <label class="checkbox-chip ${c.types.includes(t) ? 'checked' : ''}" data-value="${t}">
                <input type="checkbox" ${c.types.includes(t) ? 'checked' : ''}>
                <span>${t}</span>
            </label>
        `).join('');

        // 数据权限单选 chips（公司层级仅按组织层级划分）
        const scopeChips = MockData.companyDataScopes.map(s => `
            <label class="radio-chip ${c.dataScope === s ? 'checked' : ''}" data-value="${s}">
                <input type="radio" name="dataScope" ${c.dataScope === s ? 'checked' : ''}>
                <span>${s}</span>
            </label>
        `).join('');

        const body = `
            <div class="form-section">
                <div class="form-section-title"><i class="fa fa-info-circle"></i> 基本信息</div>
                <div class="form-grid">
                    <div class="form-item">
                        <label><span class="required">*</span>公司名称</label>
                        <input type="text" id="f-name" value="${c.name}" placeholder="请输入公司全称">
                    </div>
                    <div class="form-item">
                        <label><span class="required">*</span>统一社会信用代码</label>
                        <input type="text" id="f-credit" value="${c.creditCode}" placeholder="请输入18位统一社会信用代码" maxlength="18">
                    </div>
                    <div class="form-item">
                        <label>公司编码</label>
                        <input type="text" id="f-code" value="${c.code}" placeholder="如 COMP-013">
                    </div>
                    <div class="form-item">
                        <label><span class="required">*</span>公司层级</label>
                        <select id="f-level">
                            ${MockData.companyLevels.map(l =>
                                `<option ${c.level === l ? 'selected' : ''}>${l}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-item">
                        <label>公司法人</label>
                        <input type="text" id="f-legal" value="${c.legalPerson}" placeholder="请输入法人姓名">
                    </div>
                    <div class="form-item">
                        <label>联系人</label>
                        <input type="text" id="f-contact" value="${c.contact}" placeholder="请输入联系人">
                    </div>
                    <div class="form-item">
                        <label>联系电话</label>
                        <input type="text" id="f-phone" value="${c.phone}" placeholder="请输入联系电话">
                    </div>
                    <div class="form-item">
                        <label>状态</label>
                        <select id="f-status">
                            <option ${c.status === '启用' ? 'selected' : ''}>启用</option>
                            <option ${c.status === '禁用' ? 'selected' : ''}>禁用</option>
                        </select>
                    </div>
                    <div class="form-item full">
                        <label><span class="required">*</span>公司类型（可多选）</label>
                        <div class="checkbox-group" id="f-types">${typeChips}</div>
                        <div class="form-tip">支持多选，用于绑定不同项目合作关系</div>
                    </div>
                </div>
            </div>

            <div class="form-section">
                <div class="form-section-title"><i class="fa fa-university"></i> 银行开户信息</div>
                <div class="form-grid">
                    <div class="form-item">
                        <label>开户银行</label>
                        <input type="text" id="f-bank" value="${c.bank}" placeholder="请输入开户银行全称">
                    </div>
                    <div class="form-item">
                        <label>银行账号</label>
                        <input type="text" id="f-bankaccount" value="${c.bankAccount}" placeholder="请输入银行账号">
                    </div>
                </div>
            </div>

            <div class="form-section">
                <div class="form-section-title"><i class="fa fa-shield"></i> 权限配置</div>
                <div class="form-item full" style="margin-bottom: 18px;">
                    <label>数据权限</label>
                    <div class="radio-list" id="f-scope">${scopeChips}</div>
                    <div class="form-tip">公司层级的数据权限仅按组织层级划分（全部数据 / 本公司及下级 / 本公司）；「本部门」「本人」属于角色层级权限，请在角色管理中配置</div>
                </div>
                <div class="form-item full">
                    <label>功能权限</label>
                    <div class="perm-tree-box" id="f-perm-tree">
                        ${buildPermTreeHtml(MockData.permissionTree, 0, c.perms)}
                    </div>
                    <div class="form-tip">勾选该公司可访问的应用及功能模块</div>
                </div>
            </div>
        `;

        const footer = `
            <button class="btn btn-default" id="company-form-cancel">取消</button>
            <button class="btn btn-primary" id="company-form-submit">
                <i class="fa fa-check"></i> ${isEdit ? '保存修改' : '确定新增'}
            </button>
        `;

        openModal({
            title: `<i class="fa fa-building"></i> ${isEdit ? '编辑公司' : '新增公司'}`,
            body,
            footer,
            size: 'modal-lg'
        }, () => {
            const bodyEl = document.getElementById('modal-body');
            bindChips(bodyEl);
            bindPermTree(document.getElementById('f-perm-tree'));

            document.getElementById('company-form-cancel').onclick = closeModal;

            document.getElementById('company-form-submit').onclick = () => {
                const name = document.getElementById('f-name').value.trim();
                const credit = document.getElementById('f-credit').value.trim();
                if (!name) { toast('请输入公司名称', 'error'); return; }
                if (!credit) { toast('请输入统一社会信用代码', 'error'); return; }

                const types = getChipValues(document.getElementById('f-types'), '.checkbox-chip');
                if (types.length === 0) { toast('请至少选择一种公司类型', 'error'); return; }

                const record = {
                    name,
                    creditCode: credit,
                    code: document.getElementById('f-code').value.trim() || 'COMP-' + String(MockData.companies.length + 1).padStart(3, '0'),
                    level: document.getElementById('f-level').value,
                    legalPerson: document.getElementById('f-legal').value.trim(),
                    contact: document.getElementById('f-contact').value.trim(),
                    phone: document.getElementById('f-phone').value.trim(),
                    status: document.getElementById('f-status').value,
                    types,
                    bank: document.getElementById('f-bank').value.trim(),
                    bankAccount: document.getElementById('f-bankaccount').value.trim(),
                    dataScope: getChipValues(document.getElementById('f-scope'), '.radio-chip')[0] || '本公司',
                    perms: getPermTreeChecked(document.getElementById('f-perm-tree')),
                };

                if (isEdit) {
                    Object.assign(company, record);
                    toast('公司信息已更新', 'success');
                } else {
                    record.id = Date.now();
                    record.createTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
                    MockData.companies.unshift(record);
                    toast('公司新增成功', 'success');
                }
                closeModal();
                renderCompanies();
            };
        });
    }

    /** 权限管理 */
    function openCompanyPermission(company) {
        const scopeChips = MockData.companyDataScopes.map(s => `
            <label class="radio-chip ${company.dataScope === s ? 'checked' : ''}" data-value="${s}">
                <input type="radio" name="permScope" ${company.dataScope === s ? 'checked' : ''}>
                <span>${s}</span>
            </label>
        `).join('');

        const body = `
            <div style="background: var(--primary-bg-light); padding: 14px 16px; border-radius: 8px; margin-bottom: 20px; border: 1px solid var(--border-light);">
                <div style="font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">
                    <i class="fa fa-building" style="color: var(--primary)"></i> ${company.name}
                </div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    公司层级：${company.level}　|　统一社会信用代码：${company.creditCode}
                </div>
            </div>

            <div class="form-section">
                <div class="form-section-title"><i class="fa fa-database"></i> 数据权限</div>
                <div class="radio-list" id="perm-scope">${scopeChips}</div>
                <div class="form-tip" style="margin-top: 10px;">公司层级仅按组织层级划分数据范围，可授予的最大范围为「全部数据」</div>
            </div>

            <div class="form-section">
                <div class="form-section-title"><i class="fa fa-th-large"></i> 功能权限</div>
                <div style="margin-bottom: 10px;">
                    <button class="btn btn-sm btn-default" id="perm-check-all"><i class="fa fa-check-square-o"></i> 全选</button>
                    <button class="btn btn-sm btn-default" id="perm-uncheck-all"><i class="fa fa-square-o"></i> 全不选</button>
                </div>
                <div class="perm-tree-box" id="perm-tree-container" style="max-height: 320px;">
                    ${buildPermTreeHtml(MockData.permissionTree, 0, company.perms)}
                </div>
            </div>
        `;

        const footer = `
            <button class="btn btn-default" id="perm-cancel">取消</button>
            <button class="btn btn-primary" id="perm-save"><i class="fa fa-save"></i> 保存权限</button>
        `;

        openModal({
            title: `<i class="fa fa-shield"></i> 权限管理 - ${company.name}`,
            body,
            footer,
            size: 'modal-lg'
        }, () => {
            bindChips(document.getElementById('modal-body'));
            bindPermTree(document.getElementById('perm-tree-container'));

            document.getElementById('perm-check-all').onclick = () => {
                document.querySelectorAll('#perm-tree-container input[type="checkbox"]').forEach(c => {
                    c.checked = true;
                    c.indeterminate = false;
                });
            };
            document.getElementById('perm-uncheck-all').onclick = () => {
                document.querySelectorAll('#perm-tree-container input[type="checkbox"]').forEach(c => {
                    c.checked = false;
                    c.indeterminate = false;
                });
            };
            document.getElementById('perm-cancel').onclick = closeModal;
            document.getElementById('perm-save').onclick = () => {
                company.dataScope = getChipValues(document.getElementById('perm-scope'), '.radio-chip')[0] || company.dataScope;
                company.perms = getPermTreeChecked(document.getElementById('perm-tree-container'));
                toast('权限配置已保存', 'success');
                closeModal();
                renderCompanies();
            };
        });
    }

    // ==================================================================
    // 部门管理
    // ==================================================================
    function renderDepartmentTree() {
        const container = document.getElementById('department-tree');
        if (!container) return;

        function buildTree(nodes, level = 1) {
            return nodes.map(node => {
                const hasChildren = node.children && node.children.length > 0;
                const iconHtml = hasChildren
                    ? '<i class="fa fa-caret-down"></i>'
                    : '<i class="fa fa-file-o"></i>';
                let html = `
                    <div class="tree-node level-${level}" data-id="${node.id}">
                        ${iconHtml}
                        <i class="fa ${node.icon || 'fa-folder'}"></i>
                        <span>${node.name}</span>
                    </div>
                `;
                if (hasChildren) {
                    html += `<div class="tree-children">${buildTree(node.children, level + 1)}</div>`;
                }
                return html;
            }).join('');
        }

        container.innerHTML = buildTree(MockData.departmentTree);
        container.querySelectorAll('.tree-node').forEach(node => {
            node.addEventListener('click', function () {
                container.querySelectorAll('.tree-node').forEach(n => n.classList.remove('active'));
                this.classList.add('active');
            });
        });

        // 默认选中技术研发部
        const defaultNode = container.querySelector('.tree-node[data-id="12"]');
        if (defaultNode) defaultNode.classList.add('active');
    }

    /** 部门成员（用户名列）*/
    function renderDeptMembers() {
        const tbody = document.getElementById('dept-member-tbody');
        if (!tbody) return;
        tbody.innerHTML = MockData.deptMembers.map(m => `
            <tr>
                <td><strong>${m.name}</strong></td>
                <td>${m.username}</td>
                <td>${m.post}</td>
                <td>${m.phone}</td>
                <td><a class="link link-danger" data-action="dept-member-remove" data-id="${m.id}">移除</a></td>
            </tr>
        `).join('');
    }

    // ==================================================================
    // 用户管理
    // ==================================================================
    function renderUsers() {
        const tbody = document.getElementById('user-tbody');
        if (!tbody) return;

        const colorMap = {
            '超级管理员': 'tag-pink',
            '系统管理员': 'tag-purple',
            '部门管理员': 'tag-orange',
            '普通用户': 'tag-blue',
            '运维人员': 'tag-green',
            'EPC用户': 'tag-orange',
            '委外用户': 'tag-purple',
            '业主用户': 'tag-pink',
        };

        tbody.innerHTML = MockData.users.map(u => {
            const roleTags = u.roles.map(r =>
                `<span class="tag ${colorMap[r] || 'tag-gray'}">${r}</span>`
            ).join(' ');

            const statusTag = u.status === '启用'
                ? '<span class="status-tag status-success">启用</span>'
                : '<span class="status-tag status-warning">停用</span>';

            return `
                <tr>
                    <td><input type="checkbox" class="row-check" data-id="${u.id}"></td>
                    <td>${u.username}</td>
                    <td><strong>${u.name}</strong></td>
                    <td>${u.company}</td>
                    <td>${u.dept}</td>
                    <td>${u.post}</td>
                    <td>${roleTags}</td>
                    <td>${u.phone}</td>
                    <td>${statusTag}</td>
                    <td>
                        <a class="link" data-action="user-role" data-id="${u.id}">分配角色</a>
                        <a class="link" data-action="user-edit" data-id="${u.id}">编辑</a>
                        <a class="link link-danger" data-action="user-del" data-id="${u.id}">注销</a>
                    </td>
                </tr>
            `;
        }).join('');
    }

    /** 新增用户 */
    function openUserForm() {
        const companyOptions = MockData.companies.map(c => `<option>${c.name}</option>`).join('');
        const deptOptions = ['总经理办公室', '技术研发部', '前端研发组', '后端研发组', '测试组', '运营管理部', '财务管理部', '人力资源部', '安全管理部']
            .map(d => `<option>${d}</option>`).join('');
        const postOptions = ['总经理', '部门经理', '高级工程师', '工程师', '运维工程师', '运维主管', '项目经理', '普通员工']
            .map(p => `<option>${p}</option>`).join('');

        const body = `
            <div class="form-grid">
                <div class="form-item">
                    <label><span class="required">*</span>用户名</label>
                    <input type="text" id="u-username" placeholder="登录账号，如 zhangsan">
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>姓名</label>
                    <input type="text" id="u-name" placeholder="请输入真实姓名">
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>初始密码</label>
                    <input type="password" id="u-password" value="Abc@123456" placeholder="请输入初始密码">
                    <div class="form-tip">默认密码 Abc@123456，首次登录需修改</div>
                </div>
                <div class="form-item">
                    <label>手机号</label>
                    <input type="tel" id="u-phone" placeholder="请输入手机号">
                </div>
                <div class="form-item">
                    <label>邮箱</label>
                    <input type="email" id="u-email" placeholder="请输入邮箱">
                </div>
                <div class="form-item">
                    <label>状态</label>
                    <select id="u-status">
                        <option>启用</option>
                        <option>停用</option>
                    </select>
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>所属公司</label>
                    <select id="u-company">${companyOptions}</select>
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>所属部门</label>
                    <select id="u-dept">${deptOptions}</select>
                </div>
                <div class="form-item">
                    <label>岗位</label>
                    <select id="u-post">${postOptions}</select>
                </div>
            </div>

            <div class="form-section" style="margin-top: 22px; margin-bottom: 0;">
                <div class="form-section-title"><i class="fa fa-user-tag"></i> 分配角色</div>
                <div class="select-list-box">
                    <div class="select-list-header">
                        <span>选择角色（可多选）</span>
                        <span class="count" id="role-picked-count">已选 0 个</span>
                    </div>
                    <div class="select-list-body" id="user-role-list">
                        ${MockData.roles.filter(r => r.status === '启用').map(r => `
                            <label class="select-item">
                                <input type="checkbox" value="${r.name}">
                                <div class="select-item-info">
                                    <span class="name">${r.name}</span>
                                    <span class="sub">${r.code} · ${r.type} · 数据权限：${r.dataScope}</span>
                                </div>
                                <span class="tag ${r.type === '系统角色' ? 'tag-purple' : 'tag-blue'}">${r.type}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        const footer = `
            <button class="btn btn-default" id="user-cancel">取消</button>
            <button class="btn btn-primary" id="user-submit"><i class="fa fa-check"></i> 确定新增</button>
        `;

        openModal({
            title: '<i class="fa fa-user-plus"></i> 新增用户',
            body,
            footer,
            size: 'modal-lg'
        }, () => {
            const list = document.getElementById('user-role-list');
            list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.addEventListener('change', () => {
                    const n = list.querySelectorAll('input:checked').length;
                    document.getElementById('role-picked-count').textContent = `已选 ${n} 个`;
                });
            });

            document.getElementById('user-cancel').onclick = closeModal;
            document.getElementById('user-submit').onclick = () => {
                const username = document.getElementById('u-username').value.trim();
                const name = document.getElementById('u-name').value.trim();
                if (!username) { toast('请输入用户名', 'error'); return; }
                if (!name) { toast('请输入姓名', 'error'); return; }

                const roles = Array.from(list.querySelectorAll('input:checked')).map(c => c.value);
                if (roles.length === 0) { toast('请至少分配一个角色', 'error'); return; }

                MockData.users.unshift({
                    id: Date.now(),
                    username,
                    name,
                    company: document.getElementById('u-company').value,
                    dept: document.getElementById('u-dept').value,
                    post: document.getElementById('u-post').value,
                    roles,
                    phone: document.getElementById('u-phone').value.trim() || '-',
                    email: document.getElementById('u-email').value.trim() || '-',
                    status: document.getElementById('u-status').value,
                });
                toast(`用户「${name}」创建成功`, 'success');
                closeModal();
                renderUsers();
            };
        });
    }

    /** 分配角色（单个 / 批量）*/
    function openUserRoleAssign(users, isBatch) {
        const title = isBatch
            ? `批量分配角色（已选 ${users.length} 个用户）`
            : `分配角色 - ${users[0].name}`;

        const userInfoHtml = isBatch
            ? `<div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">${users.map(u => u.name).join('、')}</div>`
            : `<div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
                    ${users[0].username} · ${users[0].company} / ${users[0].dept}
               </div>`;

        // 已选中的角色（取第一个用户的角色作为回显）
        const preselected = isBatch
            ? []
            : users[0].roles;

        const body = `
            <div style="background: var(--primary-bg-light); padding: 14px 16px; border-radius: 8px; margin-bottom: 18px; border: 1px solid var(--border-light);">
                <div style="font-size: 15px; font-weight: 600; color: var(--text-primary);">
                    <i class="fa fa-user-tag" style="color: var(--primary)"></i> ${isBatch ? '批量分配角色' : users[0].name}
                </div>
                ${userInfoHtml}
            </div>

            <div class="select-list-box">
                <div class="select-list-header">
                    <span>选择角色（可多选）</span>
                    <span class="count" id="assign-role-count">已选 ${preselected.length} 个</span>
                </div>
                <div class="select-list-body" id="assign-role-list" style="max-height: 340px;">
                    ${MockData.roles.filter(r => r.status === '启用').map(r => `
                        <label class="select-item">
                            <input type="checkbox" value="${r.name}" ${preselected.includes(r.name) ? 'checked' : ''}>
                            <div class="select-item-info">
                                <span class="name">${r.name}</span>
                                <span class="sub">${r.code} · 数据权限：${r.dataScope} · 当前 ${r.userCount} 人</span>
                            </div>
                            <span class="tag ${r.type === '系统角色' ? 'tag-purple' : 'tag-blue'}">${r.type}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
            ${isBatch ? '<div class="form-tip" style="margin-top: 10px;">批量分配将覆盖所选用户原有的角色配置</div>' : ''}
        `;

        const footer = `
            <button class="btn btn-default" id="assign-cancel">取消</button>
            <button class="btn btn-primary" id="assign-save"><i class="fa fa-check"></i> 确定分配</button>
        `;

        openModal({
            title: `<i class="fa fa-user-tag"></i> ${title}`,
            body,
            footer,
            size: 'modal-sm'
        }, () => {
            const list = document.getElementById('assign-role-list');
            list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.addEventListener('change', () => {
                    const n = list.querySelectorAll('input:checked').length;
                    document.getElementById('assign-role-count').textContent = `已选 ${n} 个`;
                });
            });

            document.getElementById('assign-cancel').onclick = closeModal;
            document.getElementById('assign-save').onclick = () => {
                const roles = Array.from(list.querySelectorAll('input:checked')).map(c => c.value);
                if (roles.length === 0) { toast('请至少选择一个角色', 'error'); return; }
                users.forEach(u => { u.roles = [...roles]; });
                toast(isBatch
                    ? `已为 ${users.length} 个用户分配角色`
                    : `已为「${users[0].name}」分配角色`, 'success');
                closeModal();
                renderUsers();
            };
        });
    }

    /** 获取选中的用户对象 */
    function getSelectedUsers() {
        const ids = Array.from(document.querySelectorAll('#user-tbody .row-check:checked'))
            .map(c => Number(c.dataset.id));
        return MockData.users.filter(u => ids.includes(u.id));
    }

    // ==================================================================
    // 角色管理
    // ==================================================================
    function renderRoles() {
        const tbody = document.getElementById('role-tbody');
        if (!tbody) return;

        const scopeMap = {
            '全部数据': 'tag-pink',
            '本公司及下级': 'tag-purple',
            '本公司': 'tag-blue',
            '本部门': 'tag-green',
            '本人': 'tag-gray',
        };

        tbody.innerHTML = MockData.roles.map(r => {
            const typeTag = r.type === '系统角色'
                ? '<span class="tag tag-purple">系统角色</span>'
                : '<span class="tag tag-blue">业务角色</span>';
            const statusTag = r.status === '启用'
                ? '<span class="status-tag status-success">启用</span>'
                : '<span class="status-tag status-danger">禁用</span>';

            return `
                <tr>
                    <td><input type="checkbox" class="row-check" data-id="${r.id}"></td>
                    <td><strong>${r.name}</strong></td>
                    <td>${r.code}</td>
                    <td>${typeTag}</td>
                    <td><span class="tag ${scopeMap[r.dataScope] || 'tag-gray'}">${r.dataScope}</span></td>
                    <td><a class="link" data-action="role-users" data-id="${r.id}"><strong style="color: var(--primary)">${r.userCount}</strong> 人</a></td>
                    <td>${statusTag}</td>
                    <td>${r.createTime}</td>
                    <td>${r.remark}</td>
                    <td>
                        <a class="link" data-action="role-bind" data-id="${r.id}">绑定用户</a>
                        <a class="link" data-action="role-perm" data-id="${r.id}">权限</a>
                        <a class="link link-danger" data-action="role-del" data-id="${r.id}">删除</a>
                    </td>
                </tr>
            `;
        }).join('');
    }

    /** 新增角色 */
    function openRoleForm() {
        const body = `
            <div class="form-grid">
                <div class="form-item">
                    <label><span class="required">*</span>角色名称</label>
                    <input type="text" id="r-name" placeholder="请输入角色名称">
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>角色编码</label>
                    <input type="text" id="r-code" placeholder="如 custom_role">
                </div>
                <div class="form-item">
                    <label>角色类型</label>
                    <select id="r-type">
                        <option>系统角色</option>
                        <option>业务角色</option>
                    </select>
                </div>
                <div class="form-item">
                    <label>数据权限</label>
                    <select id="r-scope">
                        ${MockData.roleDataScopes.map(s => `<option>${s}</option>`).join('')}
                    </select>
                    <div class="form-tip">角色数据权限可细化到部门与个人</div>
                </div>
                <div class="form-item full">
                    <label>功能权限</label>
                    <div class="perm-tree-box" id="r-perm-tree">
                        ${buildPermTreeHtml(MockData.permissionTree, 0, [])}
                    </div>
                </div>
                <div class="form-item full">
                    <label>备注</label>
                    <input type="text" id="r-remark" placeholder="请输入备注说明">
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-default" id="role-cancel">取消</button>
            <button class="btn btn-primary" id="role-submit"><i class="fa fa-check"></i> 确定新增</button>
        `;

        openModal({
            title: '<i class="fa fa-users"></i> 新增角色',
            body,
            footer,
            size: 'modal-lg'
        }, () => {
            bindPermTree(document.getElementById('r-perm-tree'));
            document.getElementById('role-cancel').onclick = closeModal;
            document.getElementById('role-submit').onclick = () => {
                const name = document.getElementById('r-name').value.trim();
                const code = document.getElementById('r-code').value.trim();
                if (!name) { toast('请输入角色名称', 'error'); return; }
                if (!code) { toast('请输入角色编码', 'error'); return; }

                MockData.roles.unshift({
                    id: Date.now(),
                    name,
                    code,
                    type: document.getElementById('r-type').value,
                    dataScope: document.getElementById('r-scope').value,
                    userCount: 0,
                    status: '启用',
                    createTime: new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
                    remark: document.getElementById('r-remark').value.trim() || '-',
                });
                toast(`角色「${name}」创建成功`, 'success');
                closeModal();
                renderRoles();
            };
        });
    }

    /** 角色绑定用户（单个 / 批量）*/
    function openRoleBindUsers(role) {
        // 模拟：根据角色已绑定人数生成初始勾选
        const preselected = MockData.users
            .slice(0, Math.min(role.userCount, MockData.users.length))
            .map(u => u.id);

        const body = `
            <div style="background: var(--primary-bg-light); padding: 14px 16px; border-radius: 8px; margin-bottom: 18px; border: 1px solid var(--border-light);">
                <div style="font-size: 15px; font-weight: 600; color: var(--text-primary);">
                    <i class="fa fa-user-friends" style="color: var(--primary)"></i> ${role.name}
                </div>
                <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
                    ${role.code} · ${role.type} · 数据权限：${role.dataScope}
                </div>
            </div>

            <div class="select-list-box">
                <div class="select-list-header">
                    <span>选择用户（可多选，支持全选）</span>
                    <span class="count" id="bind-user-count">已选 ${preselected.length} 人</span>
                </div>
                <div class="select-list-body" id="bind-user-list" style="max-height: 340px;">
                    <label class="select-item" style="border-bottom: 1px solid var(--border-light); border-radius: 0; margin-bottom: 4px;">
                        <input type="checkbox" id="bind-select-all">
                        <div class="select-item-info">
                            <span class="name" style="color: var(--primary);">全选 / 全不选</span>
                        </div>
                    </label>
                    ${MockData.users.map(u => `
                        <label class="select-item">
                            <input type="checkbox" class="bind-user-check" value="${u.id}" ${preselected.includes(u.id) ? 'checked' : ''}>
                            <div class="user-avatar">${u.name.charAt(0)}</div>
                            <div class="select-item-info">
                                <span class="name">${u.name}（${u.username}）</span>
                                <span class="sub">${u.company} / ${u.dept} · ${u.post}</span>
                            </div>
                            <span class="status-tag ${u.status === '启用' ? 'status-success' : 'status-warning'}">${u.status}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `;

        const footer = `
            <button class="btn btn-default" id="bind-cancel">取消</button>
            <button class="btn btn-primary" id="bind-save"><i class="fa fa-link"></i> 确定绑定</button>
        `;

        openModal({
            title: `<i class="fa fa-link"></i> 绑定用户 - ${role.name}`,
            body,
            footer,
            size: 'modal-sm'
        }, () => {
            const list = document.getElementById('bind-user-list');
            const items = Array.from(list.querySelectorAll('.bind-user-check'));
            const updateCount = () => {
                const n = items.filter(c => c.checked).length;
                document.getElementById('bind-user-count').textContent = `已选 ${n} 人`;
            };

            items.forEach(cb => cb.addEventListener('change', updateCount));

            document.getElementById('bind-select-all').addEventListener('change', function () {
                items.forEach(c => { c.checked = this.checked; });
                updateCount();
            });

            document.getElementById('bind-cancel').onclick = closeModal;
            document.getElementById('bind-save').onclick = () => {
                const selected = items.filter(c => c.checked);
                if (selected.length === 0) { toast('请至少选择一个用户', 'error'); return; }
                role.userCount = selected.length;
                const names = selected.slice(0, 3).map(c => {
                    const u = MockData.users.find(x => x.id === Number(c.value));
                    return u ? u.name : '';
                }).filter(Boolean).join('、');
                toast(`已为角色「${role.name}」绑定 ${selected.length} 个用户${selected.length > 3 ? '（含 ' + names + ' 等）' : '（' + names + '）'}`, 'success');
                closeModal();
                renderRoles();
            };
        });
    }

    /** 查看角色下的用户 */
    function openRoleUsersList(role) {
        const users = MockData.users.slice(0, Math.min(role.userCount, MockData.users.length));
        const body = users.length
            ? `<div class="select-list-box"><div class="select-list-body">
                ${users.map(u => `
                    <div class="select-item" style="cursor: default;">
                        <div class="user-avatar">${u.name.charAt(0)}</div>
                        <div class="select-item-info">
                            <span class="name">${u.name}（${u.username}）</span>
                            <span class="sub">${u.company} / ${u.dept} · ${u.post}</span>
                        </div>
                        <span class="status-tag ${u.status === '启用' ? 'status-success' : 'status-warning'}">${u.status}</span>
                    </div>
                `).join('')}
            </div></div>`
            : `<div class="empty-state"><i class="fa fa-users"></i>该角色下暂无用户</div>`;

        openModal({
            title: `<i class="fa fa-users"></i> ${role.name} - 用户列表（${users.length} 人）`,
            body,
            footer: `<button class="btn btn-primary" id="role-users-close">关闭</button>`,
            size: 'modal-sm'
        }, () => {
            document.getElementById('role-users-close').onclick = closeModal;
        });
    }

    // ==================================================================
    // 应用管理
    // ==================================================================
    function renderApps() {
        const container = document.getElementById('app-category-container');
        if (!container) return;

        container.innerHTML = MockData.appCategories.map(cat => `
            <div class="app-category">
                <div class="category-header">
                    <div class="category-icon"><i class="fa ${cat.icon}"></i></div>
                    <div class="category-title">
                        <h3>${cat.name}</h3>
                        <span class="category-desc">${cat.desc}</span>
                    </div>
                    <span class="category-count">${cat.apps.length} 个应用</span>
                </div>
                <div class="app-grid">
                    ${cat.apps.map(app => `
                        <div class="app-card" data-app-id="${app.id}">
                            <div class="app-icon"><i class="fa ${app.icon}"></i></div>
                            <h4>${app.name}</h4>
                            <div class="app-code">编码：${app.code} · ${cat.name}</div>
                            <div class="app-desc">${app.desc || ''}</div>
                            <div class="app-url-edit">
                                <i class="fa fa-link"></i>
                                <input type="text" value="${app.url}" data-url-input="${app.id}" placeholder="请输入门户地址">
                                <span class="edit-btn" data-action="app-save-url" data-id="${app.id}">保存</span>
                            </div>
                            <div class="app-card-footer">
                                <label class="switch">
                                    <input type="checkbox" ${app.status ? 'checked' : ''} data-action="app-toggle" data-id="${app.id}">
                                    <span class="slider"></span>
                                </label>
                                <div class="app-actions">
                                    <a class="link" data-action="app-edit" data-id="${app.id}">编辑</a>
                                    <a class="link link-danger" data-action="app-del" data-id="${app.id}">删除</a>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    /** 查找应用及其分类 */
    function findApp(appId) {
        for (const cat of MockData.appCategories) {
            const app = cat.apps.find(a => a.id === Number(appId));
            if (app) return { app, cat };
        }
        return { app: null, cat: null };
    }

    /** 应用编辑 / 新增 */
    function openAppForm(app, cat) {
        const isEdit = !!app;
        const a = app || { name: '', code: '', icon: 'fa-cube', url: '', desc: '', status: true };

        const icons = ['fa-cube', 'fa-sitemap', 'fa-bolt', 'fa-exchange', 'fa-leaf', 'fa-database', 'fa-cog', 'fa-th-large', 'fa-bar-chart', 'fa-mobile'];
        const iconOptions = icons.map(i =>
            `<option value="${i}" ${a.icon === i ? 'selected' : ''}>${i.replace('fa-', '')}</option>`
        ).join('');

        const catOptions = MockData.appCategories.map(c =>
            `<option value="${c.key}" ${cat && cat.key === c.key ? 'selected' : ''}>${c.name}</option>`
        ).join('');

        const body = `
            <div class="form-grid">
                <div class="form-item">
                    <label><span class="required">*</span>应用名称</label>
                    <input type="text" id="a-name" value="${a.name}" placeholder="请输入应用名称">
                </div>
                <div class="form-item">
                    <label><span class="required">*</span>应用编码</label>
                    <input type="text" id="a-code" value="${a.code}" placeholder="如 asset_trace">
                </div>
                <div class="form-item">
                    <label>所属分类</label>
                    <select id="a-cat">${catOptions}</select>
                </div>
                <div class="form-item">
                    <label>图标</label>
                    <select id="a-icon">${iconOptions}</select>
                </div>
                <div class="form-item full">
                    <label><span class="required">*</span>门户地址</label>
                    <input type="text" id="a-url" value="${a.url}" placeholder="https://example.com">
                </div>
                <div class="form-item full">
                    <label>应用描述</label>
                    <input type="text" id="a-desc" value="${a.desc || ''}" placeholder="一句话描述应用用途">
                </div>
                <div class="form-item full">
                    <label>门户展示</label>
                    <div class="radio-list">
                        <label class="radio-chip ${a.status ? 'checked' : ''}" data-value="on">
                            <input type="radio" name="appStatus" ${a.status ? 'checked' : ''}><span>展示</span>
                        </label>
                        <label class="radio-chip ${!a.status ? 'checked' : ''}" data-value="off">
                            <input type="radio" name="appStatus" ${!a.status ? 'checked' : ''}><span>隐藏</span>
                        </label>
                    </div>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-default" id="app-cancel">取消</button>
            <button class="btn btn-primary" id="app-submit"><i class="fa fa-check"></i> ${isEdit ? '保存修改' : '确定新增'}</button>
        `;

        openModal({
            title: `<i class="fa fa-th-large"></i> ${isEdit ? '编辑应用' : '新增应用'}`,
            body,
            footer
        }, () => {
            const bodyEl = document.getElementById('modal-body');
            bindChips(bodyEl);

            document.getElementById('app-cancel').onclick = closeModal;
            document.getElementById('app-submit').onclick = () => {
                const name = document.getElementById('a-name').value.trim();
                const url = document.getElementById('a-url').value.trim();
                if (!name) { toast('请输入应用名称', 'error'); return; }
                if (!url) { toast('请输入门户地址', 'error'); return; }

                const targetCatKey = document.getElementById('a-cat').value;
                const targetCat = MockData.appCategories.find(c => c.key === targetCatKey);
                const status = getChipValues(bodyEl, '.radio-chip')[0] === 'on';

                const record = {
                    name,
                    code: document.getElementById('a-code').value.trim() || 'app_' + Date.now(),
                    icon: document.getElementById('a-icon').value,
                    url,
                    desc: document.getElementById('a-desc').value.trim(),
                    status,
                };

                if (isEdit) {
                    // 若分类变化则移动
                    if (cat.key !== targetCatKey) {
                        cat.apps = cat.apps.filter(x => x.id !== app.id);
                        Object.assign(app, record);
                        targetCat.apps.push(app);
                    } else {
                        Object.assign(app, record);
                    }
                    toast('应用信息已更新', 'success');
                } else {
                    record.id = Date.now();
                    targetCat.apps.push(record);
                    toast(`应用「${name}」新增成功`, 'success');
                }
                closeModal();
                renderApps();
            };
        });
    }

    // ==================================================================
    // 日志管理
    // ==================================================================
    function renderLogs(tabName = 'login') {
        const thead = document.getElementById('log-thead');
        const tbody = document.getElementById('log-tbody');
        if (!tbody || !thead) return;

        if (tabName === 'login') {
            thead.innerHTML = `
                <tr>
                    <th>日志编号</th><th>用户名</th><th>登录地点</th><th>IP地址</th>
                    <th>浏览器</th><th>操作系统</th><th>登录状态</th><th>登录时间</th>
                </tr>`;
            tbody.innerHTML = MockData.loginLogs.map(log => `
                <tr>
                    <td>${log.id}</td>
                    <td><strong>${log.username}</strong></td>
                    <td>${log.location}</td>
                    <td>${log.ip}</td>
                    <td>${log.browser}</td>
                    <td>${log.os}</td>
                    <td>${log.status === '成功'
                        ? '<span class="status-tag status-success">成功</span>'
                        : '<span class="status-tag status-danger">失败</span>'}</td>
                    <td>${log.time}</td>
                </tr>
            `).join('');
        } else {
            thead.innerHTML = `
                <tr>
                    <th>日志编号</th><th>操作人员</th><th>操作模块</th><th>操作类型</th>
                    <th>IP地址</th><th>操作状态</th><th>操作时间</th>
                </tr>`;
            tbody.innerHTML = MockData.operationLogs.map(log => `
                <tr>
                    <td>${log.id}</td>
                    <td><strong>${log.username}</strong></td>
                    <td>${log.module}</td>
                    <td>${log.action}</td>
                    <td>${log.ip}</td>
                    <td>${log.status === '成功'
                        ? '<span class="status-tag status-success">成功</span>'
                        : '<span class="status-tag status-danger">失败</span>'}</td>
                    <td>${log.time}</td>
                </tr>
            `).join('');
        }
    }

    // ==================================================================
    // 菜单管理
    // ==================================================================
    function renderMenus() {
        const tbody = document.getElementById('menu-tbody');
        if (!tbody) return;

        const typeMap = { '目录': 'tag-purple', '菜单': 'tag-blue', '按钮': 'tag-gray' };

        function build(menus, parentId = null, level = 0) {
            const items = menus.filter(m => (m.parent || null) === parentId);
            let html = '';
            items.forEach(menu => {
                const toggle = menu.type === '目录' ? '<i class="fa fa-caret-down"></i>' : '<i class="fa fa-file-text-o"></i>';
                html += `
                    <tr>
                        <td>
                            <span style="display:inline-block;width:${level * 24}px"></span>
                            <span class="menu-toggle">${toggle}</span>
                            <span class="menu-name"><i class="fa ${menu.icon}"></i></span>
                            <strong>${menu.name}</strong>
                        </td>
                        <td>${menu.icon ? `<i class="fa ${menu.icon}" style="color:var(--primary)"></i>` : '-'}</td>
                        <td>${menu.sort}</td>
                        <td><code style="background:var(--primary-bg-light);padding:2px 6px;border-radius:3px;font-size:12px">${menu.perms}</code></td>
                        <td>${menu.path || '-'}</td>
                        <td><span class="tag ${typeMap[menu.type]}">${menu.type}</span></td>
                        <td><span class="status-tag status-success">${menu.status}</span></td>
                        <td>${menu.createTime}</td>
                        <td>
                            <a class="link">新增</a>
                            <a class="link">编辑</a>
                            <a class="link link-danger">删除</a>
                        </td>
                    </tr>`;
                if (menus.some(m => m.parent === menu.id)) {
                    html += build(menus, menu.id, level + 1);
                }
            });
            return html;
        }
        tbody.innerHTML = build(MockData.menus);
    }

    // ==================================================================
    // 字典管理
    // ==================================================================
    function renderDictTypes() {
        const container = document.getElementById('dict-list');
        if (!container) return;

        container.innerHTML = MockData.dictTypes.map((d, idx) => `
            <div class="dict-item ${idx === 0 ? 'active' : ''}">
                <div><i class="fa fa-bookmark"></i> <strong>${d.name}</strong></div>
                <span class="dict-code">${d.code}</span>
            </div>
        `).join('');

        container.querySelectorAll('.dict-item').forEach(item => {
            item.addEventListener('click', function () {
                container.querySelectorAll('.dict-item').forEach(i => i.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    // ==================================================================
    // 常见问题管理
    // ==================================================================
    function renderFaqs() {
        const container = document.getElementById('faq-list');
        if (!container) return;

        container.innerHTML = MockData.faqs.map(faq => `
            <div class="faq-item">
                <div class="faq-question">
                    <div class="faq-question-text">
                        <span class="q-icon">Q.</span>${faq.question}
                    </div>
                    <div class="faq-actions">
                        <a class="link">编辑</a>
                        <a class="link">发送</a>
                        <a class="link link-danger">删除</a>
                    </div>
                </div>
                <div class="faq-meta">
                    <span><i class="fa fa-cube"></i> ${faq.app}</span>
                    <span><i class="fa fa-tag"></i> ${faq.category}</span>
                    <span><i class="fa fa-eye"></i> 浏览 ${faq.views}</span>
                    <span><i class="fa fa-thumbs-up"></i> 有用率 ${(faq.helpful * 100).toFixed(0)}%</span>
                    <span><i class="fa fa-clock-o"></i> ${faq.time}</span>
                </div>
                <div class="faq-answer"><span class="a-icon">A.</span>${faq.answer}</div>
            </div>
        `).join('');
    }

    // ==================================================================
    // 消息中心管理
    // ==================================================================
    function renderMessages() {
        const tbody = document.getElementById('message-tbody');
        if (!tbody) return;

        const typeMap = { '通知类': 'tag-blue', '业务通知': 'tag-green', '公告类': 'tag-purple', '预警类': 'tag-orange' };
        const channelMap = { '站内信': 'tag-blue', '短信': 'tag-orange', '邮件': 'tag-purple', 'APP推送': 'tag-green' };

        tbody.innerHTML = MockData.messages.map(m => {
            const channels = m.channel.split('、').map(c =>
                `<span class="tag ${channelMap[c] || 'tag-gray'}" style="margin-right:2px">${c}</span>`
            ).join('');
            return `
                <tr>
                    <td><strong>${m.name}</strong></td>
                    <td><code style="background:var(--primary-bg-light);padding:2px 6px;border-radius:3px;font-size:12px">${m.code}</code></td>
                    <td>${m.app}</td>
                    <td><span class="tag ${typeMap[m.type]}">${m.type}</span></td>
                    <td>${channels}</td>
                    <td><strong style="color:var(--primary)">${m.useCount}</strong></td>
                    <td><span class="status-tag status-success">${m.status}</span></td>
                    <td>${m.createTime}</td>
                    <td>
                        <a class="link">编辑</a>
                        <a class="link">预览</a>
                        <a class="link">发送</a>
                        <a class="link link-danger">删除</a>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // ==================================================================
    // 全局事件委托
    // ==================================================================
    function bindGlobalEvents() {
        // 菜单切换
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', function () {
                if (this.dataset.page) switchPage(this.dataset.page);
            });
        });

        // 模态框关闭
        document.getElementById('modal-close').addEventListener('click', closeModal);
        document.getElementById('modal-overlay').addEventListener('click', function (e) {
            if (e.target === this) closeModal();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') closeModal();
        });

        // 日志 Tab
        document.querySelectorAll('#page-log .tab-item').forEach(tab => {
            tab.addEventListener('click', function () {
                document.querySelectorAll('#page-log .tab-item').forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                renderLogs(this.dataset.tab);
            });
        });

        // 消息 Tab
        document.querySelectorAll('#page-message .tab-item').forEach(tab => {
            tab.addEventListener('click', function () {
                document.querySelectorAll('#page-message .tab-item').forEach(t => t.classList.remove('active'));
                this.classList.add('active');
            });
        });

        // 表头全选
        document.addEventListener('click', function (e) {
            const th = e.target.closest('thead input[type="checkbox"]');
            if (th) {
                e.stopPropagation();
                const table = th.closest('table');
                table.querySelectorAll('tbody input.row-check').forEach(c => { c.checked = th.checked; });
            }
        });

        // 全局操作委托
        document.addEventListener('click', function (e) {
            const el = e.target.closest('[data-action]');
            if (!el) return;
            const action = el.dataset.action;
            const id = el.dataset.id;

            switch (action) {
                // ---------- 公司 ----------
                case 'company-edit': {
                    const c = MockData.companies.find(x => x.id === Number(id));
                    if (c) openCompanyForm(c);
                    break;
                }
                case 'company-perm': {
                    const c = MockData.companies.find(x => x.id === Number(id));
                    if (c) openCompanyPermission(c);
                    break;
                }
                case 'company-del': {
                    const c = MockData.companies.find(x => x.id === Number(id));
                    if (!c) break;
                    showConfirm('确认删除', `确定要删除公司「${c.name}」吗？删除后该公司的数据权限关联将一并解除。`, () => {
                        MockData.companies = MockData.companies.filter(x => x.id !== Number(id));
                        toast('公司已删除', 'success');
                        renderCompanies();
                    });
                    break;
                }
                // ---------- 部门成员 ----------
                case 'dept-member-remove': {
                    MockData.deptMembers = MockData.deptMembers.filter(m => m.id !== Number(id));
                    toast('成员已移除', 'success');
                    renderDeptMembers();
                    break;
                }
                // ---------- 用户 ----------
                case 'user-role': {
                    const u = MockData.users.find(x => x.id === Number(id));
                    if (u) openUserRoleAssign([u], false);
                    break;
                }
                case 'user-edit': {
                    toast('编辑用户功能已触发（示例）', 'info');
                    break;
                }
                case 'user-del': {
                    const u = MockData.users.find(x => x.id === Number(id));
                    if (!u) break;
                    showConfirm('确认注销', `确定要注销用户「${u.name}」吗？注销后该账号将无法登录系统。`, () => {
                        u.status = '停用';
                        toast(`用户「${u.name}」已注销`, 'success');
                        renderUsers();
                    });
                    break;
                }
                // ---------- 角色 ----------
                case 'role-bind': {
                    const r = MockData.roles.find(x => x.id === Number(id));
                    if (r) openRoleBindUsers(r);
                    break;
                }
                case 'role-users': {
                    const r = MockData.roles.find(x => x.id === Number(id));
                    if (r) openRoleUsersList(r);
                    break;
                }
                case 'role-perm': {
                    toast('角色权限配置功能已触发（示例）', 'info');
                    break;
                }
                case 'role-del': {
                    const r = MockData.roles.find(x => x.id === Number(id));
                    if (!r) break;
                    showConfirm('确认删除', `确定要删除角色「${r.name}」吗？`, () => {
                        MockData.roles = MockData.roles.filter(x => x.id !== Number(id));
                        toast('角色已删除', 'success');
                        renderRoles();
                    });
                    break;
                }
                // ---------- 应用 ----------
                case 'app-save-url': {
                    const { app } = findApp(id);
                    const input = document.querySelector(`[data-url-input="${id}"]`);
                    if (app && input) {
                        app.url = input.value.trim();
                        toast(`「${app.name}」门户地址已保存`, 'success');
                    }
                    break;
                }
                case 'app-edit': {
                    const { app, cat } = findApp(id);
                    if (app) openAppForm(app, cat);
                    break;
                }
                case 'app-del': {
                    const { app, cat } = findApp(id);
                    if (!app) break;
                    showConfirm('确认删除', `确定要删除应用「${app.name}」吗？删除后门户将不再展示该应用入口。`, () => {
                        cat.apps = cat.apps.filter(x => x.id !== Number(id));
                        toast('应用已删除', 'success');
                        renderApps();
                    });
                    break;
                }
            }
        });

        // 应用开关
        document.addEventListener('change', function (e) {
            const toggle = e.target.closest('[data-action="app-toggle"]');
            if (toggle) {
                const { app } = findApp(toggle.dataset.id);
                if (app) {
                    app.status = toggle.checked;
                    toast(`「${app.name}」已${app.status ? '在门户展示' : '从门户隐藏'}`, app.status ? 'success' : 'warning');
                }
            }
        });

        // ---------- 顶部工具栏按钮 ----------
        const addCompany = document.getElementById('btn-add-company');
        if (addCompany) addCompany.onclick = () => openCompanyForm(null);

        const addUser = document.getElementById('btn-add-user');
        if (addUser) addUser.onclick = () => openUserForm();

        const batchRole = document.getElementById('btn-batch-role');
        if (batchRole) {
            batchRole.onclick = () => {
                const users = getSelectedUsers();
                if (users.length === 0) { toast('请先勾选需要分配角色的用户', 'warning'); return; }
                openUserRoleAssign(users, true);
            };
        }

        const addRole = document.getElementById('btn-add-role');
        if (addRole) addRole.onclick = () => openRoleForm();

        const addApp = document.getElementById('btn-add-app');
        if (addApp) addApp.onclick = () => openAppForm(null, MockData.appCategories[0]);
    }

    // ==================================================================
    // 初始化
    // ==================================================================
    function init() {
        renderCompanies();
        renderDepartmentTree();
        renderDeptMembers();
        renderUsers();
        renderRoles();
        renderApps();
        renderLogs('login');
        renderMenus();
        renderDictTypes();
        renderFaqs();
        renderMessages();
        bindGlobalEvents();
        bindAuthActions();
    }

    // 顶部：返回门户 / 退出登录
    function bindAuthActions() {
        const logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                showConfirm('退出登录', '确定要退出当前账号并返回登录页吗？', () => {
                    localStorage.removeItem('wb_authed');
                    localStorage.removeItem('wb_user');
                    window.location.replace('login.html');
                });
            });
        }
        // 显示当前登录用户名
        const user = localStorage.getItem('wb_user');
        const userEl = document.querySelector('.header-user > span');
        if (userEl && user) userEl.textContent = user;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();