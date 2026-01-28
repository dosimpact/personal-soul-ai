타입스크립트에서 \*\*타입 가드(Type Guard)\*\*란 런타임에 변수의 **실제 타입**을 확인하고, 그 타입을 컴파일러가 더 **좁게 추론**할 수 있도록 도와주는 메커니즘이에요. 이를 통해 코드의 특정 블록 안에서 변수가 확실히 어떤 특정 타입임을 보장하여 안전하게 해당 타입의 속성이나 메서드에 접근할 수 있게 해줍니다.

주로 \*\*유니온 타입(Union Types)\*\*과 같이 하나의 변수가 여러 타입을 가질 수 있는 상황에서 유용하며, 런타임 오류를 방지하고 타입 안전성을 높이는 데 필수적입니다.

-----

## 타입 가드의 주요 방식

타입 가드를 구현하는 몇 가지 주요 방법들이 있어요.

### 1\. `typeof` 연산자

원시 타입(`string`, `number`, `boolean`, `bigint`, `symbol`, `undefined`, `object`, `function`)에 대해 타입을 확인합니다.

```typescript
function printInfo(value: string | number) {
  if (typeof value === "string") {
    // 이 블록 안에서 value는 string 타입으로 좁혀집니다.
    console.log(value.toUpperCase()); // 안전하게 string 메서드 사용 가능
  } else {
    // 이 블록 안에서 value는 number 타입으로 좁혀집니다.
    console.log(value.toFixed(2)); // 안전하게 number 메서드 사용 가능
  }
}
```

### 2\. `instanceof` 연산자

어떤 객체가 특정 클래스의 인스턴스인지 확인합니다.

```typescript
class Bird {
  fly() { console.log('Flying'); }
}
class Fish {
  swim() { console.log('Swimming'); }
}

function move(animal: Bird | Fish) {
  if (animal instanceof Bird) {
    // animal은 Bird 타입으로 좁혀집니다.
    animal.fly();
  } else {
    // animal은 Fish 타입으로 좁혀집니다.
    animal.swim();
  }
}
```

### 3\. `in` 연산자

객체에 특정 속성(property)이 존재하는지 확인합니다. 인터페이스나 객체 리터럴 타입에 유용합니다.

```typescript
interface User {
  name: string;
}
interface Admin {
  name: string;
  role: string;
}

function greet(person: User | Admin) {
  if ('role' in person) {
    // person은 Admin 타입으로 좁혀집니다.
    console.log(`Hello, Admin ${person.name} with role ${person.role}`);
  } else {
    // person은 User 타입으로 좁혀집니다.
    console.log(`Hello, User ${person.name}`);
  }
}
```

### 4\. 사용자 정의 타입 가드 (User-Defined Type Guards)

특정 타입 판별 로직을 함수로 만들고 반환 타입을 **`parameterName is Type`** 형태로 지정하여 사용합니다. 복잡하거나 사용자 정의된 타입에 대해 타입을 좁힐 때 사용합니다.

```typescript
interface Car {
  drive: () => void;
}
interface Truck {
  haul: () => void;
}

// 사용자 정의 타입 가드 함수
function isTruck(vehicle: Car | Truck): vehicle is Truck {
  return (vehicle as Truck).haul !== undefined;
}

function operate(vehicle: Car | Truck) {
  if (isTruck(vehicle)) {
    // vehicle은 Truck 타입으로 좁혀집니다.
    vehicle.haul();
  } else {
    // vehicle은 Car 타입으로 좁혀집니다.
    vehicle.drive();
  }
}
```