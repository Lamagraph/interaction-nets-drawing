describe('INflow E2E Tests: counterexample nets (edge identity / self-loops)', () => {
    const fixtureDir = 'cypress/fixtures/counterexample';
    const namesFile = [
        '00-encode.json',
        '01-rule_a_a.json',
        '02-rule_a_d.json',
        '03-rule_a_a.json',
        '04-rule_d_d.json',
        '05-normal-form.json',
    ];
    const pathsAllFiles = namesFile.map(name => `${fixtureDir}/${name}`);

    // Upload via the same file-input stubbing as basic.cy.ts: keep the
    // transient <input type="file"> in the DOM so selectFile can use it.
    const uploadFiles = (files: string[]) => {
        cy.document()
            .then(doc => {
                const originalRemoveChild = doc.body.removeChild.bind(doc.body);

                cy.stub(doc.body, 'removeChild')
                    .callsFake(child => {
                        if (child.tagName === 'INPUT' && child.type === 'file') {
                            return child;
                        }
                        return originalRemoveChild(child);
                    })
                    .as('removeChildStub');
            })
            .then(() => {
                cy.get('[data-testid="MenuControl"] button[data-testid="upload"]').click();
            });

        cy.get('@removeChildStub')
            .should('be.called')
            .then(() => {
                cy.get('body > input[type="file"]').selectFile(files);
            });
    };

    beforeEach(() => {
        cy.visit('/');
    });

    it('single-file 00-encode.json keeps all 13 edges, including the n2 self-loop', () => {
        uploadFiles([`${fixtureDir}/00-encode.json`]);

        cy.get('[data-testid="MenuInfo"]', { timeout: 10000 }).should('contain', '00-encode.json');
        cy.get('.react-flow[id="0"]', { timeout: 10000 })
            .should('have.attr', 'data-testmode')
            .and('equal', '0');

        // Wait for layout / PortLayout effects to settle before counting.
        cy.get('.react-flow[id="0"] .react-flow__nodes', { timeout: 10000 })
            .children()
            .should('have.length', 9, { timeout: 10000 });
        cy.get('.react-flow[id="0"] .react-flow__edges', { timeout: 10000 })
            .children()
            .should('have.length', 13, { timeout: 10000 });

        // The only active (main-main) pair: animated and blue.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n0 to n8"]', {
            timeout: 10000,
        })
            .should('have.class', 'animated')
            .find('.react-flow__edge-path')
            .then($path => {
                expect($path.attr('style') ?? '').to.include('blue');
            });

        // Self-loop n2/P1-n2/P2 is a legitimate wire and must render.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n2 to n2"]', {
            timeout: 10000,
        }).should('exist');
    });

    it('multi-file comparison shows the true 00 edges in the left pane', () => {
        uploadFiles(pathsAllFiles);

        cy.get('[data-testid="MenuInfo"]', { timeout: 10000 }).should('contain', '00-encode.json');
        cy.get('.react-flow[id="0"]', { timeout: 10000 })
            .should('have.attr', 'data-testmode')
            .and('equal', '2');
        cy.get('[data-testid="SubFlowInfo"]', { timeout: 10000 }).should(
            'contain',
            '01-rule_a_a.json',
        );

        // Wait for layout / PortLayout effects to settle before counting.
        cy.get('.react-flow[id="0"] .react-flow__nodes', { timeout: 10000 })
            .children()
            .should('have.length', 9, { timeout: 10000 });
        cy.get('.react-flow[id="0"] .react-flow__edges', { timeout: 10000 })
            .children()
            .should('have.length', 13, { timeout: 10000 });

        // Edges incident to n0 and n8 from 00, not the 01 wiring.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n0 to n8"]', {
            timeout: 10000,
        })
            .should('exist')
            .and('have.class', 'animated');
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n5 to n8"]', {
            timeout: 10000,
        }).should('exist');

        // The 01 active pair must not leak into the 00 pane.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n1 to n5"]').should(
            'not.exist',
        );

        // Genuinely removed edge (present in 00, absent in 01) is tinted;
        // a preserved edge (present in both) is not.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n0 to n8"]')
            .find('.react-flow__edge-path')
            .then($path => {
                expect($path.attr('style') ?? '').to.include('lightsalmon');
            });
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n1 to n4"]')
            .find('.react-flow__edge-path')
            .then($path => {
                const style = $path.attr('style') ?? '';
                expect(style).to.not.include('lightsalmon');
                expect(style).to.not.include('lightgreen');
            });
    });

    it('Next moves the left pane to 01 with its own animated n1-n5 edge', () => {
        uploadFiles(pathsAllFiles);

        cy.get('[data-testid="MenuInfo"]', { timeout: 10000 }).should('contain', '00-encode.json');
        cy.get('.react-flow[id="0"]', { timeout: 10000 })
            .should('have.attr', 'data-testmode')
            .and('equal', '2');

        cy.get('[data-testid="MenuControl"] button[data-testid="next-step"]').click();

        cy.get('[data-testid="MenuInfo"]', { timeout: 10000 }).should(
            'contain',
            '01-rule_a_a.json',
        );
        cy.get('[data-testid="SubFlowInfo"]', { timeout: 10000 }).should(
            'contain',
            '02-rule_a_d.json',
        );

        // 01 has 7 agents / 10 edges and no n0 / n8.
        cy.get('.react-flow[id="0"] .react-flow__nodes', { timeout: 10000 })
            .children()
            .should('have.length', 7, { timeout: 10000 });
        cy.get('.react-flow[id="0"] .react-flow__edges', { timeout: 10000 })
            .children()
            .should('have.length', 10, { timeout: 10000 });
        cy.get('.react-flow[id="0"] .react-flow__node[data-id="n0"]').should('not.exist');
        cy.get('.react-flow[id="0"] .react-flow__node[data-id="n8"]').should('not.exist');
        cy.get('.react-flow[id="0"] .react-flow__node[data-id="n1"]', { timeout: 10000 }).should(
            'exist',
        );

        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n1 to n5"]', {
            timeout: 10000,
        })
            .should('exist')
            .and('have.class', 'animated');

        // The n2 self-loop survives comparison mode as well.
        cy.get('.react-flow[id="0"] .react-flow__edge[aria-label="Edge from n2 to n2"]', {
            timeout: 10000,
        }).should('exist');
    });
});
