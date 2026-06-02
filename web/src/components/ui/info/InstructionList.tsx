export default function InstructionList({ items }: { items: string[] }) {
  return (
    <div className="instruction-list">
      {items.map((item, index) => (
        <div className="instruction-item" key={item}>
          <strong>{index + 1}.</strong>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}
