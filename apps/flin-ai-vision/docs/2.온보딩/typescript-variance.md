
공변성 (Covariance), 반공변성 (Contravariance)  


공변성 (Covariance)  
- Animal타입에 Dog, Cat을 넣을 수 있다.  
- 객체 입장에서 한 번, 확장 입장에서 한 번 더 생각해야 한다.  
- 더 추상화된 타입에 더 구체화된 타입을 넣을 수 있다.  
  - 함수의 반환 타입에서 공변성을 사용 (extends)

```ts
let x = { id: 1, name: "John" };
let y = { id: 2, name: "BB", addr: "Seoul" };
let z = { id: 3 };

x = y; // 가능 (공변성)
x = z; // 불가능 (공변성)
---
// 기본 타입 정의
class Animal {
  name: string;
  constructor(name: string) { this.name = name; }
}

class Dog extends Animal {
  breed: string;
  constructor(name: string, breed: string) {
    super(name);
    this.breed = breed;
  }
}

// 공변성 예제: 함수의 반환 타입
type AnimalFactory = () => Animal;
type DogFactory = () => Dog;

// ✅ Dog는 Animal의 서브타입이므로 DogFactory는 AnimalFactory의 서브타입
const dogFactory: DogFactory = () => new Dog("멍멍이", "골든리트리버");
const animalFactory: AnimalFactory = dogFactory; // ✅ 공변성으로 인해 가능

// 사용
const animal: Animal = animalFactory(); // ✅ Animal에 Dog를 넣을 수 있다.
```


반공변성 (Contravariance)  
- 원래 지정한 것보다 더 제너릭한(덜 파생적인) 형식을 사용  
- 공변성과 반대의 개념이다.  
- 함수의 매개변수 타입에서 반공변성을 사용 (super)
- union type에서 반공변성  

```ts
// Union 타입은 반공변성(Contravariance)을 가진다  
let x: string | number;
let y: string | number | boolean;
let z: string;

x = y; // 불가능 (반공변성)
x = z; // 가능 (반공변성)

---
// 기본 타입들
type Animal = { name: string };
type Dog = { name: string; breed: string };
type Cat = { name: string; meow: () => void };

// Dog는 Animal의 서브타입 즉, Dog ⊆ Animal

type AnimalOrString = Animal | string;
type DogOrString = Dog | string;

// ❌ 공변성은 성립하지 않음
// Dog ⊆ Animal이지만 DogOrString ⊆ AnimalOrString은 성립하지 않음
const animalOrString: AnimalOrString = "hello";
// const dogOrString: DogOrString = animalOrString; // ❌ 에러!

// ✅ 반공변성은 성립함
// AnimalOrString ⊆ DogOrString (반대 방향!)
const dogOrString: DogOrString = "hello";
const animalOrString2: AnimalOrString = dogOrString; // ✅ 가능!


--- 
// 함수의 매개변수 타입에서 반공변성을 사용 (super)  
function f(cb: (input: string | number) => number) {
  return cb(1);
}
function f1(input: string|number|boolean) {
  return 1;
}

function f4(input: string) {
  return 1;
}

f(f1); // 가능
f(f4); // 불가능  왜?!!!
// f입장에서 f4함수에다가 야, 나 f4에다가 string 넣는다? number도 넣는다?
// f4입장에서는 number는 고려못했다. 따라서 불가능한 경우  

// 밴다이어그램 타입 관계는 다음처럼 된다. (상위가 제일 안전 )
// (input: string | number | boolean) => number
//     ⊃ (input: string | number) => number
//         ⊃ (input: string) => number

// 클래스에서 타입 관계는 Animal 이 더 큰 타입이다. (상위가 제일 안전)
// Dog ⊂ Animal ( sub type ⊂ super type )
---
// 반공변성 예제: 함수의 매개변수 타입
type AnimalHandler = (animal: Animal) => void;
type DogHandler = (dog: Dog) => void;

// ❌ animal handler는 뭐든 처리해! 그니까 Dog 넣어도 된다. - X 
const animalHandler: AnimalHandler = (dog: Dog) => console.log(dog.breed); // 에러!

// ✅ 반공변성: AnimalHandler는 DogHandler의 서브타입
const animalHandler: AnimalHandler = (animal: Animal) => console.log(animal.name);
const dogHandler: DogHandler = animalHandler; // ✅ 반공변성으로 인해 가능

// 사용
dogHandler(new Dog("멍멍이", "골든리트리버")); // ✅ 안전함
```

이변성 (Bivariance)   
- 공변성, 반공변성 모두 가능  
불변성 (Invariance)  
- 공변성, 반공변성 모두 불가능   

```ts
// 이변성 예제: 배열 (실제로는 이변성)
const dogs: Dog[] = [new Dog("멍멍이", "골든리트리버")];
const animals: Animal[] = dogs; // ✅ 공변적으로 작동

// 이변성 예제: 클래스 메서드 (strictFunctionTypes: false일 때)
class AnimalProcessor {
  process(animal: Animal): void {
    console.log(`Processing ${animal.name}`);
  }
}

class DogProcessor extends AnimalProcessor {
  process(dog: Dog): void { // 매개변수가 더 구체적
    console.log(`Processing ${dog.name} (${dog.breed})`);
  }
}

// ✅ 이변성으로 인해 양방향 할당 가능
const processor1: AnimalProcessor = new DogProcessor();
const processor2: DogProcessor = new AnimalProcessor();
---

// 불변성 예제: 제네릭 컨테이너
class Container<T> {
  private value: T;
  constructor(value: T) { this.value = value; }
  getValue(): T { return this.value; }
  setValue(value: T): void { this.value = value; }
}

const dogContainer = new Container(new Dog("멍멍이", "골든리트리버"));
const animalContainer = new Container(new Animal("동물"));

// ❌ 불변성: 서브타입 관계가 있어도 할당 불가
// const animalContainer2: Container<Animal> = dogContainer; // 에러!
// const dogContainer2: Container<Dog> = animalContainer; // 에러!

// 이유: setValue 때문에 타입 안전성 보장 불가
// animalContainer2.setValue(new Animal("다른 동물")); // Dog가 아닌 Animal을 넣을 수 있음

---
// ✅ 공변성: 읽기만 가능하면 안전
// - * 읽기만 하는 경우라면 추상화 타입으로 올라가는게 가능 *  
class ReadOnlyContainer<T> {
  private value: T;
  constructor(value: T) { this.value = value; }
  getValue(): T { return this.value; }  // 읽기만
}

const dogContainer = new ReadOnlyContainer(new Dog("멍멍이", "골든리트리버"));
const animalContainer: ReadOnlyContainer<Animal> = dogContainer; // ✅ 가능
const animal = animalContainer.getValue(); // ✅ 안전함

---
// ✅ 반공변성: 쓰기만 가능하면 안전
// - * 쓰기만 하는 경우라면 구체화 타입으로 내려가는게 가능  *
class WriteOnlyContainer<T> {
  private value: T;
  constructor(value: T) { this.value = value; }
  setValue(value: T): void { this.value = value; }  // 쓰기만
}

const animalContainer = new WriteOnlyContainer(new Animal("동물"));
const dogContainer: WriteOnlyContainer<Dog> = animalContainer; // ✅ 가능
dogContainer.setValue(new Dog("멍멍이", "골든리트리버")); // ✅ 안전함
```



* 타입스크립트의 **변성(Variance)**에서 말하는 불변성(Invariance) 개념은 리액트(React)에서 말하는 불변성(Immutability) 개념과는 서로 다릅니다. 

참고
- https://www.youtube.com/watch?v=ivNltriV4Ls