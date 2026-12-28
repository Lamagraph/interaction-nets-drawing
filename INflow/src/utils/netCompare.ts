import { type Edge } from '@xyflow/react';
import { type Agent, type Net } from '@/nets';

interface PropsNetCompare {
    netOne: Net;
    netTwo: Net;
    types: [typeNode: string, typeEdge: string];
    isStepUp: boolean;
    isPinPos: boolean;
}

export function compareNet(props: PropsNetCompare): Net {
    const {
        netOne,
        netTwo,
        types: [typeNode, typeEdge],
        isStepUp,
        isPinPos,
    } = props;

    const color = isStepUp ? 'lightgreen' : 'lightsalmon';

    const updateNode = (node: Agent) => {
        const nodeExisted = netTwo.agents.find(n => n.id === node.id);
        return nodeExisted
            ? {
                  ...nodeExisted,
                  style: node.style,
                  type: typeNode,
                  position: isPinPos ? node.position : nodeExisted.position,
              }
            : { ...node, style: { ...node.style, backgroundColor: color }, type: typeNode };
    };

    const nodesComp: Agent[] = [];
    netOne.agents.forEach(node => {
        const nodeComp = updateNode(node);
        nodesComp.push(nodeComp);
    });

    // Edge ids are renumbered per file, so they are not edge identity.
    // A wire is identified by the two ports it connects. Internal
    // targetHandles carry a trailing 't' (see dataManagement.ts), which
    // is stripped so edges from both nets compare on the same ports.
    const normalizeTargetHandle = (handle?: string | null): string =>
        handle?.endsWith('t') ? handle.slice(0, -1) : (handle ?? '');
    const edgeKey = (edge: Edge): string =>
        `${edge.source}:${edge.sourceHandle ?? ''}->${edge.target}:${normalizeTargetHandle(edge.targetHandle)}`;

    const updateEdge = (edge: Edge) => {
        const edgeExisted = netTwo.edges.some(e => edgeKey(e) === edgeKey(edge));
        return edgeExisted
            ? { ...edge, type: typeEdge }
            : { ...edge, style: { ...edge.style, stroke: color }, type: typeEdge };
    };

    const edgesComp: Edge[] = [];
    netOne.edges.forEach(edge => {
        const edgeComp = updateEdge(edge);
        edgesComp.push(edgeComp);
    });

    return {
        agents: nodesComp,
        edges: edgesComp,
        name: netOne.name,
    };
}
