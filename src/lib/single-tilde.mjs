// "1~9월 … 10~12월"처럼 물결표 하나로 쓴 범위가 GFM 취소선으로 바뀌는 것을 되돌린다.
// 기본 마크다운 처리기(Sätteri)에는 remark-gfm 의 singleTilde: false 같은 옵션이 없고 노드에 원문 위치도 없어서,
// 원문에 "~~그 글자~~" 가 없는 취소선만 물결표 글자로 다시 풀어 준다. (~~두 개~~ 로 쓴 취소선은 그대로)
export const singleTildeIsText = {
    name: "single-tilde-is-text",
    delete(node, ctx) {
        const text = ctx.textContent(node);
        if (ctx.source.includes(`~~${text}~~`)) return;
        ctx.replaceNode(node, [{ type: "text", value: "~" }, ...node.children, { type: "text", value: "~" }]);
    },
};
